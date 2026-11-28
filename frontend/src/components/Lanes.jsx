// Thin track-lane lines behind each section's title. Each section draws a different part of the track:
// 5K/mile = the long curve, middle distance = the bend into the straight, sprints = straight lanes.
export default function Lanes({ section }) {
  const lanes = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="lanes" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
      {lanes.map((i) => {
        const o = i * 16;
        const d =
          section === "sprints"
            ? `M ${250 + o * 1.8} 0 L ${250 + o * 1.8} 220`
            : section === "middle"
              ? `M -10 ${60 + o} L 200 ${60 + o} A ${110 - o} ${110 - o} 0 0 1 ${310 - o} ${170}`
              : `M -10 ${210 - o} C 120 ${200 - o}, 260 ${120 - o}, 410 ${40 - o * 0.4}`;
        return <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="1" />;
      })}
    </svg>
  );
}
