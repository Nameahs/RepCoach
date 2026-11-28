import { useEffect, useState } from "react";
import { generatePlan, getLatestPlan } from "../api.js";
import { SECTION_INFO } from "../utils.js";
import PlanForm from "./PlanForm.jsx";
import PlanView from "./PlanView.jsx";
import RunLogger from "./RunLogger.jsx";

// Everything inside one tab: plan form, this week's plan, and the run logger.
export default function SectionPanel({ section, runs, onRunsChanged, onAuthError }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getLatestPlan(section.id)
      .then((data) => setPlan(data.plan))
      .catch(handleError)
      .finally(() => setLoading(false));
  }, [section.id]);

  function handleError(err) {
    if (err.status === 401) onAuthError();
    else setError(err.message);
  }

  async function submit(form) {
    setBusy(true);
    setError("");
    try {
      setPlan((await generatePlan(form)).plan);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <p>{SECTION_INFO[section.id].blurb}</p>
      <PlanForm key={section.id} section={section} busy={busy} onSubmit={submit} />
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading your plan...</p>}
      {!loading && !plan && <p className="muted">No plan yet for this section. Fill in the form to get this week's plan.</p>}
      {plan && <PlanView plan={plan} />}
      <RunLogger key={`log-${section.id}`} section={section.id} plan={plan} runs={runs} onLogged={onRunsChanged} />
    </section>
  );
}
