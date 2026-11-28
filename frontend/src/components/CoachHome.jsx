import { useEffect, useState } from "react";
import { logRun } from "../api.js";
import { localISODate } from "../coach/parse.js";
import { useCoach } from "../coach/useCoach.js";
import { canListen } from "../voice/listen.js";
import { loadPref, savePref } from "../utils.js";
import Orb from "./Orb.jsx";
import PacerBoard from "./PacerBoard.jsx";
import TodayBib from "./TodayBib.jsx";

const PROMPTS = ["What's my workout today?", "Pace my reps", "How do I prep for the Longhorn Run 5K?"];
const HINTS = { idle: "Tap to talk", listening: "Listening", thinking: "Thinking", speaking: "Tap to stop", pacing: "Tap at the line" };

// Home screen: today's bib, the orb, live captions, and quick prompts. Typing is the fallback.
export default function CoachHome({ voiceOn, onNavigate, onRunsChanged, onAuthError }) {
  const coach = useCoach({ voiceOn, onNavigate, onRunsChanged, onAuthError });
  const listenable = voiceOn && canListen;
  const [typing, setTyping] = useState(!listenable);
  const [text, setText] = useState("");
  const [micNoteSeen, setMicNoteSeen] = useState(loadPref("repcoach_mic_note", false));
  const [logged, setLogged] = useState(false);

  const pacing = coach.pace && coach.pace.phase !== "done" && coach.pace.tapToFinish;
  const inSession = Boolean(coach.pace);

  // When a session starts, bring the scoreboard into view.
  useEffect(() => {
    if (inSession) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [inSession]);
  const orbState = pacing ? "pacing" : coach.orb;

  function tap() {
    if (!micNoteSeen) {
      savePref("repcoach_mic_note", true);
      setMicNoteSeen(true);
    }
    coach.tapOrb({ onCantListen: () => setTyping(true) });
  }

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    coach.handle(text.trim());
    setText("");
  }

  async function logSession() {
    const p = coach.pace;
    const today = coach.today && !coach.today.upcoming ? coach.today.day : null;
    try {
      await logRun({
        section: coach.plan?.section || (p.distance_m < 600 ? "sprints" : "middle"),
        run_date: localISODate(),
        distance_m: p.distance_m * p.splits.length,
        duration_s: Math.round(p.splits.reduce((a, b) => a + b, 0)),
        notes: `${p.splits.length} x ${p.distance_m}m, paced by RepCoach`,
        plan_id: today ? coach.plan.id : null,
        plan_day: today ? coach.plan.days.indexOf(today) : null,
      });
      setLogged(true);
      onRunsChanged();
    } catch (err) {
      if (err.status === 401) onAuthError();
    }
  }

  return (
    <>
      {coach.pace ? (
        <PacerBoard pace={coach.pace} logged={logged} onLog={logSession}
          onStop={() => coach.handle("stop")}
          onClose={() => { coach.endSession(); setLogged(false); }} />
      ) : (
        <TodayBib plan={coach.plan} today={coach.today} onNavigate={onNavigate} />
      )}

      <div className="orb-stage">
        <Orb state={orbState} onTap={tap} />
      </div>
      <p className="label orb-hint">{listenable || pacing ? HINTS[orbState] : "Type below to ask"}</p>

      <div className="captions" aria-live="polite">
        {coach.heard && <p className={`heard ${coach.orb === "listening" ? "live" : ""}`}>"{coach.heard}"</p>}
        {coach.reply && <p className="spoken" key={coach.reply}>{coach.reply}</p>}
        {!coach.heard && !coach.reply && (
          <p className="heard" style={{ marginTop: 18 }}>Ask for today's workout, get paced through reps, or log a run by voice.</p>
        )}
      </div>
      {!coach.pace && (
        <div className="prompts">
          {PROMPTS.map((p) => (
            <button key={p} className="chip" onClick={() => coach.handle(p)}>{p.replace("?", "")}</button>
          ))}
        </div>
      )}

      {!inSession && (typing ? (
        <form className="type-row" onSubmit={submit}>
          <label className="field">
            <span className="label">Ask your coach</span>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="six 400s at 75 seconds, pace me" />
          </label>
          <button className="btn" aria-label="Send">Ask</button>
        </form>
      ) : (
        <button className="link type-toggle" onClick={() => setTyping(true)}>Type instead</button>
      ))}
      {listenable && !micNoteSeen && !inSession && (
        <p className="first-note">Speech runs through your browser's speech service, which may process audio online. Typing always works.</p>
      )}
    </>
  );
}
