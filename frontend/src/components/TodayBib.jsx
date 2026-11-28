import { bibFor, formatClock } from "../coach/parse.js";
import { SECTION_INFO } from "../utils.js";

// Today's workout, styled like a race bib: one huge number and a boxed pace.
export default function TodayBib({ plan, today, onNavigate }) {
  if (!plan || !today) {
    return (
      <section className="bib">
        <div className="label">{plan ? "This week" : "Today"}</div>
        <h2 className="display bib-title" style={{ marginTop: 8 }}>{plan ? "Week done" : "No plan yet"}</h2>
        <p className="bib-sub">Pick a section to build your week.</p>
        <div className="prompts" style={{ justifyContent: "flex-start", marginTop: 14 }}>
          {Object.entries(SECTION_INFO).map(([id, info]) => (
            <button key={id} className="chip" data-section={id} onClick={() => onNavigate(id)}>
              <span className="label-accent" />{info.tab}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const { day, upcoming } = today;
  const { big, pace } = bibFor(day);
  const isWorkout = big !== day.title;
  return (
    <section className="bib" data-section={plan.section}>
      <div className="label label-accent">
        {upcoming ? `Up next · ${day.day}` : "Today"} · {SECTION_INFO[plan.section].tab}
      </div>
      <div className="bib-row">
        <h2 className={`display ${isWorkout ? "bib-big" : "bib-title"}`}>{big}</h2>
        {pace && (
          <div className="pace-box">
            <span className="label">Pace</span>
            <span className="num">{formatClock(pace)}</span>
          </div>
        )}
      </div>
      <p className="bib-sub">{isWorkout ? `${day.title}. ` : ""}{day.details}</p>
    </section>
  );
}
