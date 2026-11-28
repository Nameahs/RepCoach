import { formatClock, formatScore } from "../coach/parse.js";

// Track scoreboard shown during a spoken interval session.
export default function PacerBoard({ pace, onStop, onClose, onLog, logged }) {
  const done = pace.phase === "done";
  const phaseLabel = done ? "Session done" : pace.phase === "rest" ? "Rest" : "Run";
  return (
    <section className="pacer" aria-live="polite">
      <div className="label">
        Rep <span className="num" style={{ color: "var(--bone)" }}>{Math.min(pace.rep, pace.reps)}/{pace.reps}</span>
        {" · "}<span className="pacer-phase" data-phase={pace.phase}>{phaseLabel}</span>
        {pace.target_s ? ` · Target ${formatClock(pace.target_s)}` : ""}
      </div>
      <div className="num pacer-clock">{done ? `${pace.splits.length}×${pace.distance_m || ""}` : formatScore(pace.clock)}</div>
      {pace.splits.length > 0 && pace.distance_m && (
        <div className="splits">
          {pace.splits.map((s, i) => (
            <div key={i} className="split">
              <span className="label">#{i + 1}</span>
              <span className="num">{formatClock(s)}</span>
            </div>
          ))}
        </div>
      )}
      <div className="pacer-actions">
        {done ? (
          <>
            {pace.distance_m && !logged && <button className="btn" onClick={onLog}>Log session</button>}
            <button className="btn btn-ghost" onClick={onClose}>{logged ? "Logged. Close" : "Close"}</button>
          </>
        ) : (
          <button className="btn btn-ghost" onClick={onStop}>Stop session</button>
        )}
      </div>
    </section>
  );
}
