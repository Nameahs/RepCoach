// The coach's brain on the device. Decides what to do with each thing the runner says.
//   today / pace / log / nav / stop -> handled here with the existing API
//   anything else                   -> POST /api/coach (rule-based or AI answer)
import { useEffect, useRef, useState } from "react";
import { askCoach, getLatestPlan, logRun } from "../api.js";
import { listenOnce } from "../voice/listen.js";
import { speak, stopSpeaking } from "../voice/speak.js";
import { keepScreenOn, releaseScreen } from "../voice/wakeLock.js";
import { createPacer } from "./pacer.js";
import { formatClock, localISODate, matchIntent, sessionFromPlanDay, spokenTime } from "./parse.js";

const SECTION_IDS = ["5k_mile", "middle", "sprints"];

// Find today's planned day (or the next one, if the plan starts later this week).
function findDay(plan, { tomorrow = false } = {}) {
  if (!plan) return null;
  const target = new Date();
  if (tomorrow) target.setDate(target.getDate() + 1);
  const iso = localISODate(target);
  const exact = plan.days.find((d) => d.date === iso);
  if (exact) return { day: exact, upcoming: false };
  const next = plan.days.find((d) => d.date > iso && d.slot !== "REST");
  return next ? { day: next, upcoming: true } : null;
}

function sectionForDistance(meters, fallback) {
  if (!meters) return fallback || "5k_mile";
  if (meters < 600) return "sprints";
  if (meters <= 2000) return "middle";
  return "5k_mile";
}

export function useCoach({ voiceOn, onNavigate, onRunsChanged, onAuthError }) {
  const [orb, setOrb] = useState("idle"); // idle | listening | thinking | speaking
  const [heard, setHeard] = useState(""); // what the runner said (live while listening)
  const [reply, setReply] = useState("");
  const [plan, setPlan] = useState(null); // most recent plan across sections
  const [pace, setPace] = useState(null); // pacer snapshot while a session runs
  const pacerRef = useRef(null);
  const stopListeningRef = useRef(null);
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;

  // Load the newest plan from any section.
  useEffect(() => {
    Promise.all(SECTION_IDS.map((s) => getLatestPlan(s).then((d) => d.plan).catch((e) => {
      if (e.status === 401) onAuthError();
      return null;
    }))).then((plans) => {
      const newest = plans.filter(Boolean).sort((a, b) => b.id - a.id)[0] || null;
      setPlan(newest);
    });
    return () => pacerRef.current?.stop();
  }, []);

  async function say(text) {
    setReply(text);
    if (!voiceRef.current) return;
    setOrb("speaking");
    await speak(text);
    setOrb((current) => (current === "speaking" ? "idle" : current));
  }

  // Short cues during a session: spoken, captioned, but the orb keeps its pacer role.
  function cue(text) {
    setReply(text);
    if (voiceRef.current) speak(text);
  }

  function startPacer(session) {
    pacerRef.current?.stop();
    keepScreenOn();
    pacerRef.current = createPacer(session, {
      say: cue,
      onChange: (snap) => {
        setPace(snap);
        if (snap.phase === "done") releaseScreen();
      },
    });
    pacerRef.current.start();
  }

  async function handle(text) {
    setHeard(text);
    const intent = matchIntent(text);
    const today = findDay(plan, { tomorrow: intent.tomorrow });

    switch (intent.type) {
      case "today": {
        if (!plan) return say("You don't have a plan yet. Pick a section below and I'll build your week.");
        if (!today) return say("This week's plan is done. Build next week's from your section page.");
        const when = today.upcoming ? `Your plan starts ${today.day.day}. First up` : intent.tomorrow ? "Tomorrow" : "Today";
        if (today.day.slot === "REST") return say(`${when} is a rest day. Sleep, eat, walk. You earned it.`);
        return say(`${when}: ${today.day.title}. ${today.day.details}`);
      }

      case "pace": {
        const fromPlan = sessionFromPlanDay(today?.day);
        const sameDistance = fromPlan && (!intent.distance_m || intent.distance_m === fromPlan.distance_m);
        const base = sameDistance ? fromPlan : null;
        const session = {
          reps: intent.reps || base?.reps || (intent.distance_m ? 4 : null),
          distance_m: intent.distance_m || base?.distance_m || null,
          work_s: base?.work_s || null,
          target_s: intent.target_s || base?.target_s || null,
          rest_s: intent.rest_s || base?.rest_s || 120,
        };
        if (!session.reps || (!session.distance_m && !session.work_s)) {
          return say("Tell me the reps, like: six 800s at 2 40 with 2 minutes rest.");
        }
        const defaulted = !intent.reps && !base ? " I'll assume 4 reps; say stop anytime." : "";
        await say(`Okay. ${session.reps} by ${session.distance_m || formatClock(session.work_s)}` +
          `${session.target_s ? ` at ${spokenTime(session.target_s)}` : ""}, ${spokenTime(session.rest_s)} rest.` +
          `${defaulted} Tap the orb when you cross the line.`);
        return startPacer(session);
      }

      case "log": {
        if (!intent.distance_m && !intent.duration_s) {
          return say("Tell me the distance and time, like: I ran 3 miles in 26 minutes.");
        }
        try {
          await logRun({
            section: sectionForDistance(intent.distance_m, plan?.section),
            run_date: localISODate(),
            distance_m: intent.distance_m,
            duration_s: intent.duration_s,
          });
          onRunsChanged();
          return say(`Logged. ${intent.distance_m ? `${(intent.distance_m / 1609.34).toFixed(1)} miles` : ""}` +
            `${intent.duration_s ? ` in ${spokenTime(intent.duration_s)}` : ""}. Nice.`);
        } catch (err) {
          if (err.status === 401) return onAuthError();
          return say("I couldn't save that run. Try again from the Log tab.");
        }
      }

      case "nav":
        onNavigate(intent.view);
        return setReply("");

      case "stop":
        stopSpeaking();
        if (pacerRef.current && pace?.phase !== "done") {
          pacerRef.current.stop();
          releaseScreen();
          return say("Session stopped.");
        }
        return setOrb("idle");

      default: {
        setOrb("thinking");
        try {
          const { reply: answer } = await askCoach(text);
          return say(answer);
        } catch (err) {
          if (err.status === 401) return onAuthError();
          setOrb("idle");
          return setReply("I can't reach the coach right now. Check your connection.");
        }
      }
    }
  }

  // The orb does one thing at a time: finish a rep, stop talking, stop listening, or listen.
  function tapOrb({ onCantListen }) {
    if (pace?.tapToFinish) return pacerRef.current.tap();
    if (orb === "speaking") {
      stopSpeaking();
      return setOrb("idle");
    }
    if (orb === "listening") return stopListeningRef.current?.();
    if (!voiceOn) return onCantListen();

    setOrb("listening");
    setHeard("");
    stopListeningRef.current = listenOnce({
      onInterim: setHeard,
      onFinal: handle,
      onEnd: () => setOrb((o) => (o === "listening" ? "idle" : o)),
      onError: (code) => {
        setOrb("idle");
        if (code === "not-allowed") setReply("Mic access is blocked. Allow it in your browser, or type instead.");
        else if (code === "not-supported") onCantListen();
      },
    });
  }

  function endSession() {
    pacerRef.current?.stop();
    releaseScreen();
    setPace(null);
  }

  return { orb, heard, reply, plan, today: findDay(plan), pace, handle, tapOrb, endSession };
}
