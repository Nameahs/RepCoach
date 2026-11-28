import { SECTION_INFO } from "../utils.js";

const ACCENTS = { "5k_mile": "#e8a23b", middle: "#c8432b", sprints: "#f4f1ea" };

// Bottom navigation: Coach first, then the three equal sections, then the log.
export default function TabBar({ view, onChange }) {
  const tabs = [
    { id: "coach", label: "Coach" },
    ...Object.entries(SECTION_INFO).map(([id, info]) => ({ id, label: info.tab, accent: ACCENTS[id] })),
    { id: "log", label: "Log" },
  ];
  return (
    <nav className="tabbar" aria-label="Main">
      <ul>
        {tabs.map((t) => (
          <li key={t.id}>
            <button aria-current={view === t.id ? "page" : undefined} onClick={() => onChange(t.id)}
              style={t.accent ? { "--tab-accent": t.accent } : undefined}>
              {t.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
