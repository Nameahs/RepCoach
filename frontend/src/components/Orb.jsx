// The voice coach's main control. One big button with four looks:
// idle (breathing ring), listening (ripples), thinking (sweep), speaking (waveform).
// During a paced session it turns bone white and becomes the "I crossed the line" button.

const LABELS = {
  idle: "Talk to your coach",
  listening: "Listening. Tap to stop.",
  thinking: "Thinking",
  speaking: "Speaking. Tap to stop.",
  pacing: "Tap when you finish the rep",
};

function Mic() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export default function Orb({ state, onTap }) {
  return (
    <button className="orb" data-state={state} onClick={onTap} aria-label={LABELS[state]}>
      <span className="ring3" aria-hidden="true" />
      {state === "speaking" ? (
        <span className="bars" aria-hidden="true"><span /><span /><span /><span /><span /></span>
      ) : state === "pacing" ? (
        <span className="num" style={{ fontSize: "clamp(26px, 8vw, 36px)", letterSpacing: "0.08em" }}>DONE</span>
      ) : (
        <Mic />
      )}
    </button>
  );
}
