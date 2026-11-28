import { useState } from "react";
import { logRun } from "../api.js";
import { localISODate } from "../coach/parse.js";
import { formatDistance, formatTime, METERS_PER_UNIT, parseTime, SECTION_INFO } from "../utils.js";

// Log a run in a few fields. If a plan exists, the run can be matched to a planned day.
export default function RunLogger({ section, plan, runs, onLogged, showAllSections = false }) {
  const [form, setForm] = useState({ run_date: localISODate(), distance: "", unit: section === "sprints" ? "m" : "mi",
    time: "", effort: "", notes: "", plan_day: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const duration = parseTime(form.time);
    if (Number.isNaN(duration)) return setError(`Time should look like ${SECTION_INFO[section].timeHint}.`);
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
      setSaved(true);
      onLogged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const shown = showAllSections ? runs : runs.filter((r) => r.section === section);

  return (
    <>
      <section className="block">
        <div className="block-head"><h2 className="block-title">Log a run</h2></div>
        <form onSubmit={submit} onChange={() => setSaved(false)}>
          <div className="row">
            <label className="field"><span className="label">Date</span>
              <input type="date" value={form.run_date} onChange={set("run_date")} required />
            </label>
            <label className="field"><span className="label">Time</span>
              <input inputMode="decimal" value={form.time} onChange={set("time")} placeholder={SECTION_INFO[section].timeHint} />
            </label>
          </div>
          <div className="row">
            <label className="field"><span className="label">Distance</span>
              <span className="inline">
                <input type="number" inputMode="decimal" step="any" min="0" value={form.distance} onChange={set("distance")} />
                <select value={form.unit} onChange={set("unit")} aria-label="Unit">
                  <option value="m">m</option><option value="km">km</option><option value="mi">mi</option>
                </select>
              </span>
            </label>
            <label className="field"><span className="label">Effort 1–10</span>
              <input type="number" inputMode="numeric" min="1" max="10" value={form.effort} onChange={set("effort")} />
            </label>
          </div>
          {plan && (
            <label className="field"><span className="label">Planned workout</span>
              <select value={form.plan_day} onChange={set("plan_day")}>
                <option value="">Not from the plan</option>
                {plan.days.map((d, i) => d.slot !== "REST" && (
                  <option key={d.date} value={i}>{d.day}: {d.title}</option>
                ))}
              </select>
            </label>
          )}
          <label className="field"><span className="label">Notes</span>
            <input value={form.notes} onChange={set("notes")} maxLength={500} placeholder="Windy on the back straight" />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? "Saving..." : saved ? "Saved. Log another" : "Save run"}</button>
        </form>
      </section>

      <section className="block">
        <div className="block-head"><h2 className="block-title">Splits</h2><span className="label">Recent runs</span></div>
        {shown.length === 0 ? (
          <p className="empty">No runs yet. Your first one lands here.</p>
        ) : (
          <table className="runs">
            <thead>
              <tr>
                <th className="label">Date</th><th className="label">Dist</th>
                <th className="label">Time</th><th className="label">Effort</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="num">{r.run_date.slice(5).replace("-", "/")}</td>
                  <td className="num">{formatDistance(r.distance_m) || "–"}</td>
                  <td className="num">{formatTime(r.duration_s) || "–"}</td>
                  <td className="num">{r.effort ? `${r.effort}/10` : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
