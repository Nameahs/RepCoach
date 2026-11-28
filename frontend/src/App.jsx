import { useEffect, useState } from "react";
import { getHealth, getSections } from "./api.js";

// Short copy for each tab. Phase 2 replaces the placeholder with a real plan.
const TAB_COPY = {
  "5k_mile": "Build toward a mile or 5K, including the Longhorn Run.",
  middle: "Track work for the 800 to 1600.",
  sprints: "Speed, acceleration, and speed endurance for the 100 to 400.",
};

export default function App() {
  const [health, setHealth] = useState(null);
  const [sections, setSections] = useState([]);
  const [active, setActive] = useState("5k_mile");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getHealth(), getSections()])
      .then(([h, s]) => {
        setHealth(h);
        setSections(s.sections);
      })
      .catch(() => setError("Can't reach the API. Is the Flask server running on port 5000?"));
  }, []);

  return (
    <main className="app">
      <header>
        <h1>RepCoach</h1>
        <p className="tagline">Running plans for the 5K, mile, track, and sprints.</p>
        {health && <ModeBadges health={health} />}
      </header>

      {error && <p className="error">{error}</p>}
      {!error && !health && <p className="muted">Loading...</p>}

      {sections.length > 0 && (
        <>
          <nav className="tabs" role="tablist">
            {sections.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={active === s.id}
                className={active === s.id ? "tab active" : "tab"}
                onClick={() => setActive(s.id)}
              >
                {s.name}
              </button>
            ))}
          </nav>
          <section className="panel">
            <p>{TAB_COPY[active]}</p>
            <p className="muted">Events: {sections.find((s) => s.id === active).events.join(", ")}</p>
            <p className="muted">Plan generator coming in Phase 2.</p>
          </section>
        </>
      )}
    </main>
  );
}

// Tells the user when they are seeing fallback behavior, so demo data is never mistaken for real data.
function ModeBadges({ health }) {
  return (
    <div className="badges">
      <span className="badge">
        Planner: {health.planner_mode === "openai" ? "AI" : "Rule-based (no OpenAI key)"}
      </span>
      <span className={health.strava_mode === "demo" ? "badge demo" : "badge"}>
        Runs: {health.strava_mode === "demo" ? "DEMO DATA" : "Strava"}
      </span>
    </div>
  );
}
