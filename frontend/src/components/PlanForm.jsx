import { useState } from "react";
import { parseTime, SECTION_INFO } from "../utils.js";

// The inputs the planner needs. Same form for all three sections; only defaults differ.
export default function PlanForm({ section, busy, onSubmit }) {
  const info = SECTION_INFO[section.id];
  const [event, setEvent] = useState(info.defaultEvent);
  const [level, setLevel] = useState("beginner");
  const [days, setDays] = useState(4);
  const [recent, setRecent] = useState("");
  const [raceDate, setRaceDate] = useState(info.defaultRaceDate);
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    const recentSeconds = parseTime(recent);
    if (Number.isNaN(recentSeconds)) {
      setError(`Recent time should look like ${info.timeHint}.`);
      return;
    }
    setError("");
    onSubmit({ section: section.id, event, level, days_per_week: days,
      recent_time_s: recentSeconds, race_date: raceDate || null });
  }

  return (
    <form className="card plan-form" onSubmit={submit}>
      <div className="row">
        <label>Event
          <select value={event} onChange={(e) => setEvent(e.target.value)}>
            {section.events.map((ev) => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        </label>
        <label>Level
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>Days per week
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {[3, 4, 5, 6].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>
      <div className="row">
        <label>Recent {event} time (optional)
          <input value={recent} onChange={(e) => setRecent(e.target.value)} placeholder={info.timeHint} />
        </label>
        <label>Race date (optional)
          <input type="date" value={raceDate} onChange={(e) => setRaceDate(e.target.value)} />
        </label>
      </div>
      {section.id === "5k_mile" && raceDate === info.defaultRaceDate && (
        <p className="muted small">Race date set to the Longhorn Run (April 17, 2027). Clear it if you're not running it.</p>
      )}
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "Building your week..." : "Get this week's plan"}</button>
    </form>
  );
}
