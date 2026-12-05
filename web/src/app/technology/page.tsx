import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ElectricalArchitecture } from "@/components/electrical-architecture";
import { FirmwareControlFlow } from "@/components/firmware-control-flow";
import { SignalProcessingOverview } from "@/components/signal-processing-overview";

const components = [
  ["01", "Camera input", "OPT-IN STUDIO INPUT", "Implemented", "Studio requests camera permission only after the user starts tracking; preview and inference run in the browser."],
  ["02", "Vision interpretation", "FINGER-FLEXION ESTIMATE", "Implemented", "MediaPipe's 21 landmarks estimate five independent normalized flexion values. Semantic gesture recognition and human/robot calibration remain future work."],
  ["03", "Web digital twin", "CURRENT WEB SYSTEM", "Implemented", "The browser simulation uses the same HandPose for manual controls, presets, games, motion sequences, and optional camera input."],
  ["04", "Tendon-driven hand", "PHYSICAL PROTOTYPE", "Partial test", "The owner reports printing and assembling one index finger; a complete hand and automatic actuation have not been validated."],
  ["05", "SG90 servomotors", "PLANNED ACTUATION", "Unvalidated", "Five SG90 channels exist in experimental firmware, but no five-servo hand operation has been demonstrated."],
  ["06", "NXP controller", "EXPERIMENTAL FIRMWARE", "Prepared", "KL25Z application sources and a shared UART parser exist. Board compilation, flashing and physical UART/PWM tests remain pending."],
] as const;

export default function Technology() {
  return <div className="technology-page">
    <section className="tech-hero">
      <div className="hero-topline"><span>TECHNOLOGY / PROJECT NOTES</span><span>03 / 03 — THE SYSTEM</span></div>
      <div className="tech-hero-main">
        <div className="tech-hero-copy">
          <p className="eyebrow"><i /> AN ARCHITECTURE IN PROGRESS</p>
          <h1>From intent<br />to <em>motion.</em></h1>
          <p className="body-large">A five-finger robotic hand concept, paired with an interactive browser simulation.</p>
          <p className="tech-hero-model-meta">V2N HAND / V4 R1 ASSEMBLY · DIGITAL TWIN</p>
        </div>
        <figure className="tech-hero-visual">
          <span className="tech-hero-visual-glow" aria-hidden="true" />
          <Image
            className="tech-hero-image"
            src="/images/tuki-v2n-v4-r1-technology-hero-3q.webp"
            alt="TUKI right robotic hand and V4 R1 forearm assembly, shown as a browser digital twin"
            width={299}
            height={735}
            priority
            sizes="(max-width: 480px) 150px, (max-width: 880px) 180px, 240px"
          />
        </figure>
      </div>
      <div className="tech-hero-bottom"><span>BROWSER SIMULATION / IMPLEMENTED</span><span>PHYSICAL FULL-HAND OPERATION / NOT VALIDATED</span></div>
    </section>

    <section className="tech-flow">
      <div className="tech-flow-copy">
        <div className="section-index">01 — ARCHITECTURE MAP</div>
        <p className="eyebrow">CAMERA-DRIVEN SIMULATION / STATUS BY STAGE</p>
        <h2>From camera<br /><em>to motion.</em></h2>
        <p className="tech-flow-note"><span>INSPECT THE FLOW</span><span>Select a stage to see its role and implementation status.</span></p>
      </div>
      <ArchitectureDiagram />
    </section>

    <ElectricalArchitecture />
    <FirmwareControlFlow />
    <SignalProcessingOverview />

    <section className="tech-components">
      <div className="section-index">02 — WHAT&apos;S KNOWN</div>
      <div className="component-head"><h2>Designed with<br /><em>the unknowns visible.</em></h2><p>We distinguish what is available, what is planned, and what is already working in the browser.</p></div>
      <div className="component-list">{components.map(([number, title, subtitle, status, description]) => <article className="component-row" key={number}>
        <span className="component-num">{number}</span><div><small>{subtitle}</small><h3>{title}</h3></div>
        <span className={status === "Implemented" ? "component-status implemented" : "component-status"}>{status}</span><p>{description}</p>
      </article>)}</div>
    </section>

    <section className="project-status" id="project-status" aria-labelledby="project-status-title">
      <div className="section-index">03 - DEVELOPMENT STATUS</div>
      <div className="project-status-heading">
        <div><p className="eyebrow">WHAT WORKS / WHAT REMAINS OPEN</p><h2 id="project-status-title">A clear view<br /><em>of the prototype.</em></h2></div>
        <p>Web behavior, firmware readiness, and physical evidence are tracked separately. Simulation results do not imply movement of the printed hand.</p>
      </div>
      <div className="project-status-grid">
        <article><span className="status-tag is-live">IMPLEMENTED</span><h3>Browser simulation</h3><p>Five normalized fingers, gestures, sequences, games, browser voice where supported, and the V2N + V4 R1 visual twin.</p></article>
        <article><span className="status-tag is-live">SIMULATION INPUT</span><h3>Camera Tracking</h3><p>MediaPipe flexion estimates drive only the browser pose. Camera hardware compatibility is not claimed as physically verified here.</p></article>
        <article><span className="status-tag">EXPERIMENTAL</span><h3>ESP32 / KL25Z firmware</h3><p>Protocol and control source are present; host parser tests are separate from board builds. UART, PWM timing, watchdog and Wi-Fi require toolchain/device verification.</p></article>
        <article><span className="status-tag">OWNER-REPORTED TEST</span><h3>Single index prototype</h3><p>The owner reports about 125 degrees flexion when pulling a fishing line, without self-return. A closed-loop experiment increased jams. No complete five-finger actuation was demonstrated.</p></article>
      </div>
      <p className="project-status-footnote">Automatic finger return remains unresolved. There is no implemented PID, physical position feedback, force control, or validated full-hand operation.</p>
    </section>

    <section className="boundaries">
      <p className="eyebrow">THE IMPORTANT DETAILS</p><h2>Progress, with<br /><em>honest edges.</em></h2>
      <div className="boundary-grid">
        <div><span>01 / MOVEMENT</span><p>Finger values are normalized from 0 to 1. They are simulation inputs, not physical servo angles or validated joint positions.</p></div>
        <div><span>02 / SENSING</span><p>No pressure or tactile sensors are part of the current project version. The website does not show live sensor data.</p></div>
        <div><span>03 / CONTROL</span><p>Servo calibration, tendon-to-joint mapping, control messages, and physical travel limits remain to be established.</p></div>
      </div>
      <Link className="button button-light" href="/studio">Explore the simulation <ArrowUpRight size={15} /></Link>
    </section>

    <section className="boundaries design-credit" id="credits" aria-labelledby="credits-title">
      <div className="design-credit-copy">
        <p className="eyebrow">DESIGN CREDIT</p>
        <h2 id="credits-title">Built on shared<br /><em>ideas and work.</em></h2>
        <p className="body-large">The browser twin brings the project&apos;s articulated hand and forearm assembly into one interactive visual reference. Its geometry helps explain TUKI; it does not certify a physical assembly.</p>
      </div>

      <div className="design-credit-grid" aria-label="Design provenance and model limits">
        <article className="design-credit-card">
          <span>01 / CURRENT ASSEMBLY</span>
          <h3>V2N + V4 R1</h3>
          <p>The web twin combines the owner-supplied V2N articulated hand, V4 R1 assembly triangulated from the supplied STEP, and five nominal SG90 references positioned from R1 pulley-axis coordinates.</p>
        </article>
        <article className="design-credit-card">
          <span>02 / MODEL LIMITS</span>
          <h3>Visual reference only</h3>
          <p>Servo dimensions are nominal. The palm-to-wrist interface, clearances, door sweep, electronics fit, and tendon routing have not been validated as a physical assembly. The GLB is not manufacturing data.</p>
        </article>
        <article className="design-credit-card">
          <span>03 / HISTORICAL REFERENCE</span>
          <h3>Earlier prototypes</h3>
          <p>Earlier TUKI prototypes explored and adapted Shapekit&apos;s <a href="https://shapekit.cc/robot-hand" target="_blank" rel="noreferrer">Tendon-Driven Robot Hand</a>.</p>
        </article>
        <article className="design-credit-card">
          <span>04 / LICENSE &amp; ATTRIBUTION</span>
          <h3>CC BY-NC 4.0</h3>
          <p>The license permits adaptations under its conditions; it does not automatically classify every later TUKI component. No exact matching facets were detected in the reviewed earlier V2N STL meshes, which does not certify mechanical independence. Shapekit is not affiliated with or endorsing TUKI. <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">Read the license</a>.</p>
        </article>
      </div>
    </section>
  </div>;
}
