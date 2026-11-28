// Turns what the runner says (or a plan's workout text) into numbers. Pure functions, unit-tested.

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, a: 1,
};
const TRACK_DISTANCES = "100|150|200|300|400|500|600|800|1000|1200|1500|1600";

const toNumber = (word) => (word in NUMBER_WORDS ? NUMBER_WORDS[word] : Number(word));

// "2:40" -> 160, "72 seconds" -> 72, "26 minutes" -> 1560
export function parseDuration(text, { preferMinutes = false } = {}) {
  const clock = text.match(/(\d{1,2}):(\d{2})/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const secs = text.match(/(\d+(?:\.\d+)?)\s*(seconds?|secs?|s)\b/);
  if (secs) return Number(secs[1]);
  const mins = text.match(/(\d+(?:\.\d+)?)\s*(minutes?|mins?)\b/);
  if (mins) return Math.round(Number(mins[1]) * 60);
  return preferMinutes ? null : null;
}

// "3 miles" -> 4828, "5k" -> 5000, "800 repeats" -> 800
export function parseDistance(text) {
  const withUnit = text.match(/(\d+(?:\.\d+)?)\s*(miles?|mi\b|k\b|km|kilometers?|meters?|metres?|m\b)/);
  if (withUnit) {
    const n = Number(withUnit[1]);
    const unit = withUnit[2];
    if (unit.startsWith("mi")) return Math.round(n * 1609.34);
    if (unit === "k" || unit.startsWith("k")) return Math.round(n * 1000);
    return Math.round(n);
  }
  const track = text.match(new RegExp(`\\b(${TRACK_DISTANCES})s?\\b`));
  return track ? Number(track[1]) : null;
}

// "six 800s", "6 x 400", "5 reps" -> count
export function parseReps(text) {
  const words = `\\d+|${Object.keys(NUMBER_WORDS).join("|")}`;
  const patterns = [
    new RegExp(`\\b(${words})\\s*(?:x|by|times)\\s*\\d`),
    new RegExp(`\\b(${words})\\s+(?:${TRACK_DISTANCES})s?\\b`),
    new RegExp(`\\b(${words})\\s+(?:reps|repeats|repetitions|intervals)\\b`),
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && toNumber(m[1]) > 1 && toNumber(m[1]) <= 30) return toNumber(m[1]);
  }
  return null;
}

// "with 90 seconds rest", "2 minutes recovery", "rest 2:00"
export function parseRest(text) {
  const after = text.match(/(?:rest|recovery|jog)\s+(?:of\s+)?(\d{1,2}:\d{2}|\d+\s*(?:seconds?|secs?|s|minutes?|mins?))/);
  const before = text.match(/(\d{1,2}:\d{2}|\d+\s*(?:seconds?|secs?|minutes?|mins?))\s+(?:rest|recovery|jog)/);
  const hit = after || before;
  return hit ? parseDuration(hit[1]) : null;
}

// Decide what the runner wants. Order matters: "pace me through today's workout" is a pace request.
export function matchIntent(raw) {
  const text = raw.toLowerCase().trim();
  if (/\b(stop|cancel|end (the )?session|quit)\b/.test(text)) return { type: "stop" };

  if (/\b(pace me|time me|pace my|coach me through|start (my |the )?(session|workout|reps))\b|\b(repeats|reps)\b/.test(text)) {
    const target = text.match(/\bat\s+(\d{1,2}:\d{2}|\d+\s*(?:seconds?|secs?|s)\b)/);
    return {
      type: "pace",
      reps: parseReps(text),
      distance_m: parseDistance(text),
      target_s: target ? parseDuration(target[1]) : null,
      rest_s: parseRest(text),
    };
  }

  if (/\b(log|i ran|i did|just ran|just did)\b/.test(text)) {
    const inPart = text.match(/\bin\s+(.+)$/);
    return {
      type: "log",
      distance_m: parseDistance(text),
      duration_s: inPart ? parseDuration(inPart[1]) : null,
    };
  }

  const nav = text.match(/\b(open|show|go to)\b.*\b(sprints?|middle|800|5k|mile|log)\b/);
  if (nav) {
    const target = { sprint: "sprints", sprints: "sprints", middle: "middle", 800: "middle", "5k": "5k_mile", mile: "5k_mile", log: "log" };
    return { type: "nav", view: target[nav[2]] };
  }

  if (/\b(today|tomorrow|workout|what'?s on|what is on|my plan)\b/.test(text)) {
    return { type: "today", tomorrow: /\btomorrow\b/.test(text) };
  }
  return { type: "ask", text: raw };
}

// Read a plan day's text into a pace-able session.
// "5 x 800m at 5K pace (about 4:10), 2 min jog between." -> { reps: 5, distance_m: 800, target_s: 250, rest_s: 120 }
export function sessionFromPlanDay(day) {
  if (!day?.details) return null;
  const text = day.details.toLowerCase();

  // Only reps that open the workout count (not "finish with 4 x 20s strides" on an easy day).
  const distanceReps = text.match(/^(\d+)\s*x\s*(?:flying\s+)?(\d+)m\b/);
  const timeReps = text.match(/^(\d+)\s*x\s*(\d+)\s*(s|min)\b/);
  if (!distanceReps && !timeReps) return null;

  const pace = text.match(/about\s+(\d{1,2}:\d{2}|\d+s)/);
  let rest = 120;
  const restRange = text.match(/(\d+)\s*to\s*(\d+)s\s*rest/);
  const restSecs = text.match(/(\d+)s\s*(?:rest|walk|jog)/);
  const restMins = text.match(/(\d+)\s*min\s*(?:rest|jog|walk)/);
  if (restRange) rest = Number(restRange[2]);
  else if (restMins) rest = Number(restMins[1]) * 60;
  else if (restSecs) rest = Number(restSecs[1]);
  else if (/full (recovery|rest)|walk back/.test(text)) rest = 150;
  else if (/(\d+)m jog between/.test(text)) rest = 90;

  if (timeReps && (!distanceReps || timeReps.index < distanceReps.index)) {
    const work = Number(timeReps[2]) * (timeReps[3] === "min" ? 60 : 1);
    const fartlek = text.match(/\/\s*(\d+)\s*min/);
    return { reps: Number(timeReps[1]), distance_m: null, work_s: work, target_s: null,
      rest_s: fartlek ? Number(fartlek[1]) * 60 : rest, title: day.title };
  }
  return {
    reps: Number(distanceReps[1]),
    distance_m: Number(distanceReps[2]),
    work_s: null,
    target_s: pace ? parseDuration(pace[1]) : null,
    rest_s: rest,
    title: day.title,
  };
}

// Big bib-style label for a workout: "5×800", "6×45s", or the title.
export function bibFor(day) {
  const s = sessionFromPlanDay(day);
  if (!s) return { big: day?.title || "", pace: null };
  const unit = s.distance_m ? `${s.distance_m}` : s.work_s >= 60 ? `${s.work_s / 60}min` : `${s.work_s}s`;
  return { big: `${s.reps}×${unit}`, pace: s.target_s };
}

// Scoreboard clock: always m:ss.
export function formatScore(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function formatClock(seconds) {
  if (seconds == null) return "";
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total}s`;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

// For speech: 72 -> "72 seconds", 250 -> "4 10"
export function spokenTime(seconds) {
  const total = Math.round(seconds);
  if (total < 90) return `${total} seconds`;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return s === 0 ? `${m} minutes` : `${m} ${String(s).padStart(2, "0")}`;
}

// Today's date in the runner's own time zone, as YYYY-MM-DD.
export const localISODate = (d = new Date()) => d.toLocaleDateString("en-CA");
