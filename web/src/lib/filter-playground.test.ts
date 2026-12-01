import { describe, expect, it } from "vitest";
import { DEFAULT_ONE_EURO_SETTINGS } from "@/lib/hand-tracking";
import { runFilterScenario } from "@/lib/filter-playground";

describe("synthetic filter playground", () => {
  it("uses the shared processor to settle on a step input", () => {
    const samples = runFilterScenario("step", "index");
    expect(samples[29].detected).toBe(0);
    expect(samples[30].detected).toBe(0.65);
    expect(samples.at(-1)?.calibrated).toBe(0.65);
    // One Euro output intentionally approaches the target instead of snapping to it.
    expect(samples.at(-1)?.filtered).toBeGreaterThan(0.63);
    expect(samples.at(-1)?.filtered).toBeLessThan(0.65);
  });

  it("shows a gradual input, deterministic noise, and an abrupt input distinctly", () => {
    const gradual = runFilterScenario("gradual", "middle");
    const noisy = runFilterScenario("noise", "middle");
    const sudden = runFilterScenario("sudden", "middle");
    expect(gradual[60].detected).toBeGreaterThan(gradual[20].detected);
    expect(noisy.map((sample) => sample.detected)).toEqual(runFilterScenario("noise", "middle").map((sample) => sample.detected));
    expect(sudden[7].detected).toBe(0);
    expect(sudden[8].detected).toBe(1);
  });

  it("respects the configured per-finger speed cap for a sudden full-range change", () => {
    const settings = { ...DEFAULT_ONE_EURO_SETTINGS, maxSpeedPerSecond: 0.5, deadZone: 0 };
    const samples = runFilterScenario("sudden", "thumb", settings);
    const maximumFrameDelta = (settings.maxSpeedPerSecond * 33) / 1000;

    for (let index = 1; index < samples.length; index += 1) {
      expect(Math.abs(samples[index].filtered - samples[index - 1].filtered)).toBeLessThanOrEqual(maximumFrameDelta + 1e-9);
    }
    expect(samples.at(-1)?.filtered).toBeCloseTo(1, 2);
  });

  it("changes the filtered response when filter settings change", () => {
    const slow = runFilterScenario("sudden", "ring", {
      ...DEFAULT_ONE_EURO_SETTINGS,
      maxSpeedPerSecond: 0.4,
      deadZone: 0,
    });
    const fast = runFilterScenario("sudden", "ring", {
      ...DEFAULT_ONE_EURO_SETTINGS,
      maxSpeedPerSecond: 4,
      minCutoffHz: 5,
      beta: 0.1,
      deadZone: 0,
    });
    expect(fast[20].filtered).toBeGreaterThan(slow[20].filtered);
  });
});
