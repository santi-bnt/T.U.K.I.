import {
  DEFAULT_ONE_EURO_SETTINGS,
  HandPoseProcessor,
  type OneEuroSettings,
} from "@/lib/hand-tracking";
import { OPEN_HAND, type Finger } from "@/lib/motion";

export type FilterScenario = "step" | "gradual" | "noise" | "sudden";

export interface FilterSample {
  elapsedMs: number;
  detected: number;
  calibrated: number;
  filtered: number;
}

export const FILTER_SCENARIOS: readonly { id: FilterScenario; label: string; description: string }[] = [
  { id: "step", label: "Step", description: "A medium flexion request that holds steady." },
  { id: "gradual", label: "Gradual", description: "A smooth ramp from open to mostly flexed." },
  { id: "noise", label: "Noisy", description: "A held pose with deterministic landmark jitter." },
  { id: "sudden", label: "Sudden", description: "A fast full-range request that exposes the speed cap." },
];

const SAMPLE_INTERVAL_MS = 33;
const SAMPLE_COUNT = 121;

function scenarioValue(scenario: FilterScenario, frame: number): number {
  switch (scenario) {
    case "step":
      return frame < 30 ? 0 : 0.65;
    case "gradual":
      return Math.min(0.88, (frame / 90) * 0.88);
    case "noise":
      return Math.max(0, Math.min(1, 0.52 + Math.sin(frame * 2.37) * 0.12 + Math.cos(frame * 0.71) * 0.055));
    case "sudden":
      return frame < 8 ? 0 : 1;
  }
}

/** Runs deterministic input through the same per-finger processor used by Camera Tracking. */
export function runFilterScenario(
  scenario: FilterScenario,
  finger: Finger,
  settings: OneEuroSettings = DEFAULT_ONE_EURO_SETTINGS,
): FilterSample[] {
  const processor = new HandPoseProcessor();
  processor.configure(settings, finger);

  return Array.from({ length: SAMPLE_COUNT }, (_, frame) => {
    const detected = scenarioValue(scenario, frame);
    const timestampMs = frame * SAMPLE_INTERVAL_MS;
    const pose = { ...OPEN_HAND, [finger]: detected };
    const result = processor.process(pose, timestampMs, timestampMs);
    if (!result.accepted) {
      throw new Error(`Synthetic filter input was rejected: ${result.reason}`);
    }

    return {
      elapsedMs: timestampMs,
      detected: result.rawPose[finger],
      calibrated: result.calibratedPose[finger],
      filtered: result.filteredPose[finger],
    };
  });
}
