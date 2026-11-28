// Small helpers shared by the screens.

export const LONGHORN_RUN_DATE = "2027-04-17";

// Per-section copy and form defaults. Each section gets the same structure, so none reads as the main one.
export const SECTION_INFO = {
  "5k_mile": {
    tab: "5K/Mile",
    hero: "Mile–5K",
    sub: "Road and track",
    blurb: "Aerobic engine and race pace, from the mile to the Longhorn Run.",
    defaultEvent: "5k",
    defaultRaceDate: LONGHORN_RUN_DATE,
    timeHint: "25:30",
  },
  middle: {
    tab: "800–1600",
    hero: "800–1600",
    sub: "Middle distance",
    blurb: "Speed you can hold. Track reps for the 800, 1500, and 1600.",
    defaultEvent: "800",
    defaultRaceDate: "",
    timeHint: "2:15",
  },
  sprints: {
    tab: "Sprints",
    hero: "100–400",
    sub: "Sprints",
    blurb: "Acceleration, top speed, and speed endurance. Quality over volume.",
    defaultEvent: "100",
    defaultRaceDate: "",
    timeHint: "12.8",
  },
};

// "25:30" -> 1530, "12.8" -> 12.8, "" -> null, junk -> NaN
export function parseTime(text) {
  const value = text.trim();
  if (!value) return null;
  const parts = value.split(":").map(Number);
  if (parts.some(Number.isNaN)) return NaN;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

export function formatTime(seconds) {
  if (seconds == null) return "";
  if (seconds < 90) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = String(Math.round(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

export const METERS_PER_UNIT = { m: 1, km: 1000, mi: 1609.34 };

// Track distances read best in meters, road distances in miles.
export function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1609.34).toFixed(2)}mi`;
}

// localStorage can throw (private mode), so wrap it.
export function loadPref(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
export function savePref(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}
