import { bibFor, localISODate } from "../coach/parse.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDate = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

// The week as a scoreboard. Hard days get the section's accent bar; race day is inverted.
export default function PlanView({ plan }) {
  const today = localISODate();
  const toRace = plan.weeks_to_race != null ? `${plan.weeks_to_race} wks to race` : "No race set";
  return (
    <section className="block">
      <div className="block-head">
        <h2 className="block-title">Week of {shortDate(plan.week_start)}</h2>
        <span className="label">{plan.phase} · {toRace} · {plan.source === "openai" ? "AI" : "Rule-based"}</span>
      </div>
      <ol className="days">
        {plan.days.map((d) => {
          const { big } = bibFor(d);
          const cls = ["day", d.slot === "RACE" ? "race" : d.hard ? "hard" : "", d.date === today ? "today" : ""].join(" ");
          return (
            <li key={d.date} className={cls}>
              <span className="label day-name">{d.date === today ? "Today" : d.day}</span>
              <div>
                <h4>{d.title}</h4>
                <p>{d.details}</p>
              </div>
              {big !== d.title && <span className="day-bib">{big}</span>}
            </li>
          );
        })}
      </ol>
      <div className="notes">{plan.notes.map((n) => <p key={n}>{n}</p>)}</div>
    </section>
  );
}
