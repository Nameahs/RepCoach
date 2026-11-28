import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPacer } from "./pacer.js";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("pacer", () => {
  it("runs timed reps and rests on its own", () => {
    const said = [];
    const pacer = createPacer({ reps: 2, work_s: 30, rest_s: 20, distance_m: null, target_s: null },
      { say: (t) => said.push(t), onChange: () => {} });
    pacer.start();
    vi.advanceTimersByTime(31_000); // rep 1 ends
    vi.advanceTimersByTime(21_000); // rest ends, rep 2 starts
    vi.advanceTimersByTime(31_000); // rep 2 ends -> done
    expect(said[0]).toBe("Rep 1 of 2. 30 seconds. Go.");
    expect(said).toContain("Halfway.");
    expect(said).toContain("Ten seconds.");
    expect(said).toContain("Rep 2 of 2. 30 seconds. Go.");
    expect(said.at(-1)).toMatch(/^That's the session/);
    expect(pacer.snapshot().phase).toBe("done");
  });

  it("records splits when the runner taps at the line", () => {
    const said = [];
    const pacer = createPacer({ reps: 3, distance_m: 400, target_s: 72, rest_s: 60, work_s: null },
      { say: (t) => said.push(t), onChange: () => {} });
    pacer.start();
    vi.advanceTimersByTime(36_500);
    expect(said).toContain("Halfway. 36 seconds.");
    vi.advanceTimersByTime(34_000); // 70.5s
    pacer.tap();
    expect(pacer.snapshot().phase).toBe("rest");
    expect(Math.round(pacer.snapshot().splits[0])).toBe(71);
    expect(said.at(-1)).toBe("That's 71 seconds. Rest 60 seconds.");
    pacer.stop();
  });
});
