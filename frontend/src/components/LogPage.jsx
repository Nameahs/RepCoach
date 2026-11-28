import { useState } from "react";
import { SECTION_INFO } from "../utils.js";
import RunLogger from "./RunLogger.jsx";

// Every run in one place, with a section picker for new ones.
export default function LogPage({ runs, onRunsChanged, health }) {
  const [section, setSection] = useState("5k_mile");
  return (
    <div data-section={section}>
      <header className="hero">
        <div className="label hero-sub">Training log</div>
        <h1 className="display hero-name" style={{ color: "var(--bone)" }}>Log</h1>
      </header>
      <div className="label">Section</div>
      <div className="chips" role="group" aria-label="Section">
        {Object.entries(SECTION_INFO).map(([id, info]) => (
          <button key={id} className="chip" data-section={id} aria-pressed={section === id} onClick={() => setSection(id)}>
            {info.tab}
          </button>
        ))}
      </div>
      <RunLogger key={section} section={section} plan={null} runs={runs} onLogged={onRunsChanged} showAllSections />
      {health && (
        <p className="mode-note">
          Planner: <b>{health.planner_mode === "openai" ? "AI" : "Rule-based (no OpenAI key)"}</b> · Strava:{" "}
          <b>{health.strava_mode === "demo" ? "Demo mode" : "Connected"}</b>
        </p>
      )}
    </div>
  );
}
