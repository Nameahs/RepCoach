import { useEffect, useState } from "react";
import { getHealth, getRuns, getSections, getToken, setToken } from "./api.js";
import AuthForm from "./components/AuthForm.jsx";
import CoachHome from "./components/CoachHome.jsx";
import LogPage from "./components/LogPage.jsx";
import SectionPanel from "./components/SectionPanel.jsx";
import TabBar from "./components/TabBar.jsx";
import { loadPref, savePref } from "./utils.js";
import { stopSpeaking } from "./voice/speak.js";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function App() {
  const [health, setHealth] = useState(null);
  const [sections, setSections] = useState([]);
  const [view, setView] = useState("coach"); // coach | 5k_mile | middle | sprints | log
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [runs, setRuns] = useState([]);
  const [voicePref, setVoicePref] = useState(loadPref("repcoach_voice", true));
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

  // Desktop app only: tell the local server this window is open, and say bye when it closes,
  // so RepCoach shuts itself down with no separate "stop" step.
  useEffect(() => {
    if (!health?.desktop) return;
    const ping = () => fetch("/api/ping", { method: "POST" }).catch(() => {});
    const bye = () => navigator.sendBeacon?.("/api/bye");
    ping();
    const timer = setInterval(ping, 10_000);
    window.addEventListener("pagehide", bye);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", bye);
    };
  }, [health?.desktop]);

  function refreshRuns() {
    getRuns().then((d) => setRuns(d.runs)).catch((err) => err.status === 401 && logout());
  }

  function logout() {
    stopSpeaking();
    setToken(null);
    setLoggedIn(false);
    setRuns([]);
    setView("coach");
  }

  function navigate(next) {
    stopSpeaking();
    setView(next);
    window.scrollTo(0, 0);
  }

  function toggleVoice() {
    if (voicePref) stopSpeaking();
    setVoicePref(!voicePref);
    savePref("repcoach_voice", !voicePref);
  }

  // The voice flag (server) decides if voice exists at all; the toggle lets a runner mute it (library, class).
  const voiceAllowed = Boolean(health?.features?.voice_cues);
  const voiceOn = voiceAllowed && voicePref;
  const now = new Date();
  const section = sections.find((s) => s.id === view);

  return (
    <div className="shell" data-section={section ? view : undefined}>
      <header className="topbar">
        <span className="wordmark">REPCOACH</span>
        <div className="topbar-right">
          <span className="label">{DAYS[now.getDay()]} {now.getDate()} {MONTHS[now.getMonth()]}</span>
          {loggedIn && voiceAllowed && (
            <button className="toggle" aria-pressed={voicePref} onClick={toggleVoice}>
              Voice {voicePref ? "on" : "off"}
            </button>
          )}
          {loggedIn && <button className="toggle" onClick={logout}>Log out</button>}
        </div>
      </header>

      {error && <p className="error" style={{ marginTop: 24 }}>{error}</p>}
      {!error && !health && <p className="label" style={{ marginTop: 24 }}>Loading...</p>}

      {health && !loggedIn && <AuthForm onAuthed={(token) => { setToken(token); setLoggedIn(true); }} />}

      {health && loggedIn && (
        <main>
          {view === "coach" && (
            <CoachHome voiceOn={voiceOn} onNavigate={navigate} onRunsChanged={refreshRuns} onAuthError={logout} />
          )}
          {section && (
            <SectionPanel key={view} section={section} runs={runs} onRunsChanged={refreshRuns} onAuthError={logout} />
          )}
          {view === "log" && <LogPage runs={runs} onRunsChanged={refreshRuns} health={health} />}
        </main>
      )}

      {health && loggedIn && <TabBar view={view} onChange={navigate} />}
    </div>
  );
}
