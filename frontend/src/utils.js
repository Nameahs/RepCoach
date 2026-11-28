// Small helpers shared by the forms.

export const LONGHORN_RUN_DATE = "2027-04-17";

// Per-section form defaults and copy.
export const SECTION_INFO = {
  "5k_mile": {
    blurb: "Build toward a mile or 5K, including the Longhorn Run.",
    defaultEvent: "5k",
    defaultRaceDate: LONGHORN_RUN_DATE,
    timeHint: "e.g. 25:30",
  },
  middle: {
    blurb: "Track work for the 800 to 1600.",
    defaultEvent: "800",
    defaultRaceDate: "",
    timeHint: "e.g. 2:15",
  },
  sprints: {
    blurb: "Acceleration, top speed, and speed endurance for the 100 to 400.",
    defaultEvent: "100",
    defaultRaceDate: "",
    timeHint: "e.g. 12.8",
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

// Track distances read best in meters, road distances in km and miles.
export function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km (${(meters / 1609.34).toFixed(2)} mi)`;
}
