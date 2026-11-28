// Shows the 7-day plan. Hard days and race day are highlighted.
export default function PlanView({ plan }) {
  const label = plan.weeks_to_race != null ? `${plan.weeks_to_race} weeks to race` : "No race date";
  return (
    <div className="card">
      <div className="plan-head">
        <h3>Week of {plan.week_start}</h3>
        <span className="muted small">
          {plan.event} | {plan.phase} phase | {label} | {plan.source === "openai" ? "AI coach" : "Rule-based"}
        </span>
      </div>
      <ol className="days">
        {plan.days.map((d) => (
          <li key={d.date} className={`day ${d.slot === "RACE" ? "race" : d.hard ? "hard" : ""}`}>
            <span className="day-name">{d.day}</span>
            <div>
              <strong>{d.title}</strong>
              <p>{d.details}</p>
            </div>
          </li>
        ))}
      </ol>
      {plan.notes.map((n) => <p key={n} className="muted small">{n}</p>)}
    </div>
  );
}
