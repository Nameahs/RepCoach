import { useEffect, useState } from "react";
import { getHealth, getRuns, getSections, getToken, setToken } from "./api.js";
import AuthForm from "./components/AuthForm.jsx";
import SectionPanel from "./components/SectionPanel.jsx";

export default function App() {
  const [health, setHealth] = useState(null);
  const [sections, setSections] = useState([]);
  const [active, setActive] = useState("5k_mile");
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [runs, setRuns] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getHealth(), getSections()])
      .then(([h, s]) => {
        setHealth(h);
        setSections(s.sections);
      })
      .catch(() => setError("Can't reach the API. Is the Flask server running on port 5000?"));
  }, []);

  useEffect(() => {
    if (loggedIn) refreshRuns();
  }, [loggedIn]);

  function refreshRuns() {
    getRuns().then((d) => setRuns(d.runs)).catch((err) => err.status === 401 && logout());
  }

  function logout() {
    setToken(null);
    setLoggedIn(false);
    setRuns([]);
  }

  return (
    <main className="app">
      <header>
        <div className="title-row">
          <h1>RepCoach</h1>
          {loggedIn && <button className="link" onClick={logout}>Log out</button>}
        </div>
        <p className="tagline">Running plans for the 5K, mile, track, and sprints.</p>
        {health && <ModeBadges health={health} />}
      </header>

      {error && <p className="error">{error}</p>}
      {!error && !health && <p className="muted">Loading...</p>}

      {health && !loggedIn && (
        <AuthForm onAuthed={(token) => { setToken(token); setLoggedIn(true); }} />
      )}

      {loggedIn && sections.length > 0 && (
        <>
          <nav className="tabs" role="tablist">
            {sections.map((s) => (
              <button key={s.id} role="tab" aria-selected={active === s.id}
                className={active === s.id ? "tab active" : "tab"} onClick={() => setActive(s.id)}>
                {s.name}
              </button>
            ))}
          </nav>
          <SectionPanel key={active} section={sections.find((s) => s.id === active)}
            runs={runs} onRunsChanged={refreshRuns} onAuthError={logout} />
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
        Strava: {health.strava_mode === "demo" ? "DEMO MODE" : "Connected"}
      </span>
    </div>
  );
}
