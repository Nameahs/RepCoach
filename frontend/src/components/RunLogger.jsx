import { useState } from "react";
import { logRun } from "../api.js";
import { formatDistance, formatTime, METERS_PER_UNIT, parseTime, SECTION_INFO } from "../utils.js";

const today = () => new Date().toISOString().slice(0, 10);

// Log a run in a few fields. If a plan exists, the run can be matched to a planned day.
export default function RunLogger({ section, plan, runs, onLogged }) {
  const [form, setForm] = useState({ run_date: today(), distance: "", unit: section === "sprints" ? "m" : "mi",
    time: "", effort: "", notes: "", plan_day: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const duration = parseTime(form.time);
    if (Number.isNaN(duration)) return setError("Time should look like 25:30 or 12.8.");
    const distance = form.distance ? Math.round(Number(form.distance) * METERS_PER_UNIT[form.unit]) : null;
    setBusy(true);
    setError("");
    try {
      await logRun({
        section, run_date: form.run_date, distance_m: distance,
        duration_s: duration == null ? null : Math.round(duration),
        effort: form.effort || null, notes: form.notes,
        plan_id: plan && form.plan_day !== "" ? plan.id : null,
        plan_day: form.plan_day === "" ? null : Number(form.plan_day),
      });
      setForm({ ...form, distance: "", time: "", effort: "", notes: "", plan_day: "" });
      onLogged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const sectionRuns = runs.filter((r) => r.section === section);

  return (
    <div className="card">
      <h3>Log a run</h3>
      <form onSubmit={submit}>
        <div className="row">
          <label>Date<input type="date" value={form.run_date} onChange={set("run_date")} required /></label>
          <label>Distance
            <span className="inline">
              <input type="number" step="any" min="0" value={form.distance} onChange={set("distance")} />
              <select value={form.unit} onChange={set("unit")}>
                <option value="m">m</option><option value="km">km</option><option value="mi">mi</option>
              </select>
            </span>
          </label>
          <label>Time<input value={form.time} onChange={set("time")} placeholder={SECTION_INFO[section].timeHint.replace("e.g. ", "")} /></label>
        </div>
        <div className="row">
          <label>Effort (1 to 10)
            <input type="number" min="1" max="10" value={form.effort} onChange={set("effort")} />
          </label>
          {plan && (
            <label>Planned workout
              <select value={form.plan_day} onChange={set("plan_day")}>
                <option value="">Not from the plan</option>
                {plan.days.map((d, i) => d.slot !== "REST" && (
                  <option key={d.date} value={i}>{d.day}: {d.title}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <label>Notes<input value={form.notes} onChange={set("notes")} maxLength={500} /></label>
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? "Saving..." : "Save run"}</button>
      </form>

      <h4>Recent runs</h4>
      {sectionRuns.length === 0 ? (
        <p className="muted">No runs logged yet. Your first one will show up here.</p>
      ) : (
        <ul className="runs">
          {sectionRuns.map((r) => (
            <li key={r.id}>
              <strong>{r.run_date}</strong>
              {r.distance_m ? ` | ${formatDistance(r.distance_m)}` : ""}
              {r.duration_s ? ` | ${formatTime(r.duration_s)}` : ""}
              {r.effort ? ` | effort ${r.effort}/10` : ""}
              {r.notes ? ` | ${r.notes}` : ""}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
