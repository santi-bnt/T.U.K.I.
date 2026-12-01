import Link from "next/link";
import { DEFAULT_ONE_EURO_SETTINGS, MIN_CALIBRATION_SPAN } from "@/lib/hand-tracking";

const STAGES = ["Camera frame", "MediaPipe worker", "21 landmarks", "Per-finger calibration", "One Euro + dead zone + speed cap", "HandMotionController", "Shared HandPose / GLB"] as const;

export function SignalProcessingOverview() {
  return (
    <section className="signal-process-section" aria-labelledby="signal-process-title">
      <div className="technical-section-head">
        <div><span className="tech-kicker">BROWSER SIGNAL PATH · VISUAL ONLY</span><h2 id="signal-process-title">See what each stage changes.</h2></div>
        <p>Camera estimates enter the same single-pose controller as manual controls, games, and playback. Filtering here is for visual motion, not the servo loop.</p>
      </div>
      <ol className="signal-stage-list">{STAGES.map((stage, index) => <li key={stage}><small>0{index + 1}</small><b>{stage}</b></li>)}</ol>
      <div className="signal-process-footer">
        <div className="signal-parameters">
          <span>DEFAULT CAMERA FILTER SETTINGS</span>
          <b>{DEFAULT_ONE_EURO_SETTINGS.minCutoffHz.toFixed(1)} Hz min cutoff · β {DEFAULT_ONE_EURO_SETTINGS.beta.toFixed(3)} · dead zone {DEFAULT_ONE_EURO_SETTINGS.deadZone.toFixed(3)} · max {DEFAULT_ONE_EURO_SETTINGS.maxSpeedPerSecond.toFixed(1)} normalized/s</b>
          <small>Calibration span below {MIN_CALIBRATION_SPAN.toFixed(2)} is reported as unusable. Stale frames are rejected; tracking loss and recovery are surfaced in Studio.</small>
        </div>
        <Link className="button button-outline" href="/studio#signal-lab">Open the filter lab</Link>
      </div>
      <p className="signal-process-limit">No semantic camera gesture classifier, physical PID, position feedback, force control, or camera-to-servo connection is implemented.</p>
    </section>
  );
}
