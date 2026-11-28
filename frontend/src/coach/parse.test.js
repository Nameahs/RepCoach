import { describe, expect, it } from "vitest";
import { bibFor, matchIntent, parseDistance, sessionFromPlanDay } from "./parse.js";

describe("matchIntent", () => {
  it("reads a pace request with reps, distance, target, and rest", () => {
    expect(matchIntent("six 800s at 2:40 with 2 minutes rest, pace me")).toEqual({
      type: "pace", reps: 6, distance_m: 800, target_s: 160, rest_s: 120,
    });
  });

  it("treats '800 repeats' as a pace request without a rep count", () => {
    const intent = matchIntent("I've got 800 repeats, pace me");
    expect(intent.type).toBe("pace");
    expect(intent.distance_m).toBe(800);
    expect(intent.reps).toBeNull();
  });

  it("reads today's workout and open questions", () => {
    expect(matchIntent("What's my workout today?").type).toBe("today");
    expect(matchIntent("How do I prep for the Longhorn Run 5K").type).toBe("ask");
  });

  it("reads a run to log", () => {
    expect(matchIntent("I ran 3 miles in 26 minutes")).toEqual({ type: "log", distance_m: 4828, duration_s: 1560 });
  });

  it("navigates and stops", () => {
    expect(matchIntent("open sprints")).toEqual({ type: "nav", view: "sprints" });
    expect(matchIntent("stop").type).toBe("stop");
  });
});

describe("plan parsing", () => {
  it("parses distance reps with pace and rest", () => {
    const day = { title: "5K intervals", details: "5 x 800m at 5K pace (about 4:10), 2 min jog between." };
    expect(sessionFromPlanDay(day)).toMatchObject({ reps: 5, distance_m: 800, target_s: 250, rest_s: 120 });
    expect(bibFor(day)).toEqual({ big: "5×800", pace: 250 });
  });

  it("parses timed reps and sprint recoveries", () => {
    expect(sessionFromPlanDay({ details: "6 x 1 min fast / 1 min easy." })).toMatchObject({ reps: 6, work_s: 60, rest_s: 60 });
    expect(sessionFromPlanDay({ details: "8 x 20m from a 3-point start at 95%, walk back (full recovery)." }))
      .toMatchObject({ reps: 8, distance_m: 20, rest_s: 150 });
    expect(sessionFromPlanDay({ details: "6 x 400m at 1500 pace (about 75s), 60 to 90s rest." }))
      .toMatchObject({ target_s: 75, rest_s: 90 });
  });

  it("returns null for easy runs", () => {
    expect(sessionFromPlanDay({ details: "35 min at a pace you could talk at." })).toBeNull();
    expect(sessionFromPlanDay({ details: "30 min easy. Finish with 4 x 20s strides." })).toBeNull();
    expect(parseDistance("5k")).toBe(5000);
  });
});
