import { useEffect, useState } from "react";
import { generatePlan, getLatestPlan } from "../api.js";
import { SECTION_INFO } from "../utils.js";
import Lanes from "./Lanes.jsx";
import PlanForm from "./PlanForm.jsx";
import PlanView from "./PlanView.jsx";
import RunLogger from "./RunLogger.jsx";

// One section page: hero, this week's plan, the plan form, and the run logger.
export default function SectionPanel({ section, runs, onRunsChanged, onAuthError }) {
  const info = SECTION_INFO[section.id];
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="hero">
        <Lanes section={section.id} />
        <div className="label hero-sub label-accent">{info.sub} · {section.events.join(" / ")}</div>
        <h1 className="display hero-name">{info.hero}</h1>
        <p className="hero-blurb">{info.blurb}</p>
      </header>

      {error && <p className="error">{error}</p>}
      {loading && <p className="label">Loading your week...</p>}
      {plan && <PlanView plan={plan} />}

      <section className="block">
        <div className="block-head">
          <h2 className="block-title">{plan ? "New week" : "Build your week"}</h2>
        </div>
        <PlanForm key={section.id} section={section} busy={busy} onSubmit={submit} />
      </section>

      <RunLogger key={`log-${section.id}`} section={section.id} plan={plan} runs={runs} onLogged={onRunsChanged} />
    </>
  );
}
