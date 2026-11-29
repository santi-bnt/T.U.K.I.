"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_ONE_EURO_SETTINGS,
  type OneEuroSettings,
} from "@/lib/hand-tracking";
import { FINGERS, type Finger } from "@/lib/motion";
import { FILTER_SCENARIOS, runFilterScenario, type FilterScenario, type FilterSample } from "@/lib/filter-playground";

const FINGER_NAMES: Record<Finger, string> = {
  thumb: "Thumb",
  index: "Index",
  middle: "Middle",
  ring: "Ring",
  pinky: "Pinky",
};

const FILTER_CONTROLS: { key: keyof OneEuroSettings; label: string; min: number; max: number; step: number; suffix: string; digits: number }[] = [
  { key: "minCutoffHz", label: "Minimum cutoff", min: 0.2, max: 5, step: 0.1, suffix: "Hz", digits: 1 },
  { key: "beta", label: "Speed response · beta", min: 0, max: 0.2, step: 0.005, suffix: "", digits: 3 },
  { key: "derivativeCutoffHz", label: "Derivative cutoff", min: 0.2, max: 5, step: 0.1, suffix: "Hz", digits: 1 },
  { key: "deadZone", label: "Dead zone", min: 0, max: 0.08, step: 0.002, suffix: "", digits: 3 },
  { key: "maxSpeedPerSecond", label: "Maximum speed", min: 0.2, max: 5, step: 0.1, suffix: "normalized/s", digits: 1 },
];

function createLine(samples: FilterSample[], key: keyof Pick<FilterSample, "detected" | "calibrated" | "filtered">): string {
  if (!samples.length) return "";
  const firstTime = samples[0].elapsedMs;
  const timeRange = Math.max(1, samples[samples.length - 1].elapsedMs - firstTime);
  return samples.map((sample, index) => {
    const x = 42 + ((sample.elapsedMs - firstTime) / timeRange) * 600;
    const y = 194 - sample[key] * 150;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function SignalPlot({ samples }: { samples: FilterSample[] }) {
  const detectedPath = useMemo(() => createLine(samples, "detected"), [samples]);
  const calibratedPath = useMemo(() => createLine(samples, "calibrated"), [samples]);
  const filteredPath = useMemo(() => createLine(samples, "filtered"), [samples]);

  return (
    <div className="filter-plot-wrap">
      <div className="filter-plot-legend" aria-label="Chart legend">
        <span className="legend-detected">Detected input</span>
        <span className="legend-calibrated">Calibrated</span>
        <span className="legend-filtered">Filtered output</span>
      </div>
      <svg className="filter-plot" viewBox="0 0 680 230" role="img" aria-label="Synthetic input and filtered normalized finger values over time">
        {[0, 0.5, 1].map((value) => {
          const y = 194 - value * 150;
          return <g key={value}><line x1="42" x2="642" y1={y} y2={y} /><text x="9" y={y + 4}>{value.toFixed(1)}</text></g>;
        })}
        <line className="filter-plot-axis" x1="42" x2="642" y1="194" y2="194" />
        <path className="filter-line detected" d={detectedPath} />
        <path className="filter-line calibrated" d={calibratedPath} />
        <path className="filter-line filtered" d={filteredPath} />
        <text className="filter-plot-time" x="42" y="222">0 s</text>
        <text className="filter-plot-time" x="642" y="222" textAnchor="end">{(samples[samples.length - 1]?.elapsedMs ?? 0) / 1000}s</text>
      </svg>
    </div>
  );
}

export function FilterPlayground() {
  const [scenario, setScenario] = useState<FilterScenario>("step");
  const [finger, setFinger] = useState<Finger>("index");
  const [settings, setSettings] = useState<OneEuroSettings>({ ...DEFAULT_ONE_EURO_SETTINGS });
  const samples = useMemo(() => runFilterScenario(scenario, finger, settings), [scenario, finger, settings]);
  const latest = samples[samples.length - 1];
  const scenarioDescription = FILTER_SCENARIOS.find((item) => item.id === scenario)?.description;

  const updateSetting = (key: keyof OneEuroSettings, value: number) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setScenario("step");
    setFinger("index");
    setSettings({ ...DEFAULT_ONE_EURO_SETTINGS });
  };

  return (
    <section className="filter-playground" id="signal-lab" aria-labelledby="filter-playground-title">
      <div className="technical-section-head">
        <div><span className="tech-kicker">SIGNAL LAB · SYNTHETIC INPUT</span><h2 id="filter-playground-title">See the filter respond.</h2></div>
        <p>No camera needed. This lab runs deterministic sample values through the same `HandPoseProcessor` used by Camera Tracking.</p>
      </div>

      <div className="filter-lab-toolbar">
        <div className="filter-scenario-list" role="group" aria-label="Synthetic input pattern">
          {FILTER_SCENARIOS.map((item) => <button key={item.id} type="button" aria-pressed={scenario === item.id} onClick={() => setScenario(item.id)}>{item.label}</button>)}
        </div>
        <label className="filter-finger-select">Test finger<select value={finger} onChange={(event) => setFinger(event.target.value as Finger)}>{FINGERS.map((item) => <option key={item} value={item}>{FINGER_NAMES[item]}</option>)}</select></label>
        <button type="button" className="button button-quiet filter-reset" onClick={reset}>Reset settings</button>
      </div>
      <p className="filter-scenario-description">{scenarioDescription}</p>

      <div className="filter-lab-grid">
        <div className="filter-lab-chart">
          <SignalPlot samples={samples} />
          <div className="filter-stage-values" aria-live="polite">
            <div><small>Detected</small><b>{latest.detected.toFixed(3)}</b></div>
            <div><small>Calibrated</small><b>{latest.calibrated.toFixed(3)}</b></div>
            <div><small>Filtered</small><b>{latest.filtered.toFixed(3)}</b></div>
          </div>
          <p className="filter-lab-note">Synthetic calibration is intentionally identity-mapped here. The lab does not submit a pose to Studio or hardware.</p>
        </div>

        <div className="filter-lab-controls">
          {FILTER_CONTROLS.map((control) => {
            const value = settings[control.key];
            return <label key={control.key} className="filter-setting">
              <span>{control.label}<b>{value.toFixed(control.digits)}{control.suffix ? ` ${control.suffix}` : ""}</b></span>
              <input type="range" min={control.min} max={control.max} step={control.step} value={value} onChange={(event) => updateSetting(control.key, Number(event.target.value))} aria-label={control.label} />
            </label>;
          })}
          <p>Changing a control recomputes the plotted sequence with the production filter. Values are normalized for the web simulation.</p>
        </div>
      </div>
    </section>
  );
}
