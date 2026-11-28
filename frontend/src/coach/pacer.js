// Spoken interval pacer. A small state machine driven by a 250 ms tick.
//
//   run  -> (tap "done", or the work time ends for timed reps) -> rest
//   rest -> (rest countdown ends) -> run (next rep) ... -> done
//
// It never touches the DOM. The UI passes in `say(text)` and `onChange(snapshot)`.
import { spokenTime } from "./parse.js";

export function createPacer(session, { say, onChange }) {
  const { reps, distance_m, work_s, target_s, rest_s } = session;
  let rep = 1;
  let phase = "run";
  let phaseStart = Date.now();
  let splits = [];
  let cued = new Set(); // cues already spoken this phase
  let timer = null;

  const elapsed = () => (Date.now() - phaseStart) / 1000;

  function snapshot() {
    const e = elapsed();
    return {
      phase, rep, reps, distance_m, work_s, target_s, rest_s, splits: [...splits],
      clock: phase === "rest" ? Math.max(0, rest_s - e) : phase === "run" && work_s ? Math.max(0, work_s - e) : e,
      tapToFinish: phase === "run" && !work_s,
    };
  }

  function startRep() {
    phase = "run";
    phaseStart = Date.now();
    cued = new Set();
    const what = distance_m ? `${distance_m} meters` : `${spokenTime(work_s)}`;
    const goal = target_s ? `, target ${spokenTime(target_s)}` : "";
    say(`Rep ${rep} of ${reps}. ${what}${goal}. Go.`);
  }

  function finishRep() {
    if (phase !== "run") return;
    splits.push(elapsed());
    if (rep >= reps) return finish();
    phase = "rest";
    phaseStart = Date.now();
    cued = new Set();
    const split = distance_m ? `That's ${spokenTime(splits.at(-1))}. ` : "";
    say(`${split}Rest ${spokenTime(rest_s)}.`);
    onChange(snapshot());
  }

  function finish() {
    phase = "done";
    clearInterval(timer);
    const summary = distance_m && splits.length
      ? ` Average ${spokenTime(splits.reduce((a, b) => a + b, 0) / splits.length)}.`
      : "";
    say(`That's the session. ${reps} reps done.${summary} Nice work.`);
    onChange(snapshot());
  }

  function once(key, fn) {
    if (!cued.has(key)) {
      cued.add(key);
      fn();
    }
  }

  function tick() {
    const e = elapsed();
    if (phase === "run") {
      if (work_s) {
        if (work_s >= 30 && e >= work_s / 2) once("half", () => say("Halfway."));
        if (e >= work_s) finishRep();
      } else if (target_s) {
        if (target_s >= 40 && e >= target_s / 2) once("half", () => say(`Halfway. ${spokenTime(target_s / 2)}.`));
        if (e >= target_s) once("target", () => say("Target time."));
      }
    } else if (phase === "rest") {
      if (rest_s >= 20 && e >= rest_s - 10) once("ten", () => say("Ten seconds."));
      if (e >= rest_s) {
        rep += 1;
        startRep();
      }
    }
    onChange(snapshot());
  }

  return {
    start() {
      startRep();
      timer = setInterval(tick, 250);
      onChange(snapshot());
    },
    tap: finishRep, // runner taps the orb when they cross the line
    stop() {
      clearInterval(timer);
      phase = "done";
      onChange(snapshot());
    },
    snapshot,
  };
}
