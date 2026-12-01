const FLOW = [
  { number: "01", title: "Command source", detail: "USB console or the ESP32's optional token-protected LAN API." },
  { number: "02", title: "ESP32 bridge", detail: "Validates the line, then relays ASCII over UART2 at 115200 8N1." },
  { number: "03", title: "KL25Z parser", detail: "UART1 receives the crossed link; the shared parser rejects malformed commands and ranges." },
  { number: "04", title: "Safety gate", detail: "ARM state, per-channel enable flags, limits, calibration flags, and link timeout are checked." },
  { number: "05", title: "TPM0 outputs", detail: "Five independent nominal 50 Hz outputs update through bounded pulse interpolation." },
  { number: "06", title: "SG90 signals", detail: "One signal per finger; external 5 V supplies servo power, with common ground." },
] as const;

const COMMANDS = [
  ["PING", "PONG link check"],
  ["STATUS", "arm, fault, enables, current and target pulses"],
  ["ARM", "rejected when no channel is enabled"],
  ["DISARM", "PWM goes low; servo supply stays connected"],
  ["SET 0 1500", "target pulse in µs, subject to channel limits"],
  ["POSE 1500 1500 1500 1500 1500", "all five pulse targets validated atomically"],
  ["OPEN / CLOSE", "rejected until per-servo gesture calibration is complete"],
  ["STOP", "cancel targets; PWM remains active while armed"],
] as const;

export function FirmwareControlFlow() {
  return (
    <section className="firmware-flow-section" aria-labelledby="firmware-flow-title">
      <div className="technical-section-head">
        <div><span className="tech-kicker">EXPERIMENTAL FIRMWARE · NO WEB LINK</span><h2 id="firmware-flow-title">Command to pulse.</h2></div>
        <p>The ESP32 is a local bridge; the KL25Z owns command checks, actuator state, and PWM. The public browser simulation does not connect to either board.</p>
      </div>
      <ol className="firmware-flow-list">
        {FLOW.map((step, index) => <li key={step.number}>
          <span className="firmware-flow-number">{step.number}</span>
          <div><h3>{step.title}</h3><p>{step.detail}</p></div>
          {index < FLOW.length - 1 && <span className="firmware-flow-arrow" aria-hidden="true">→</span>}
        </li>)}
      </ol>
      <div className="firmware-safety-row">
        <article><span>LINK TIMEOUT · 1.5 s</span><p>If the armed KL25Z receives no valid command, it disarms, sets PWM low, and latches a fault until `DISARM`.</p></article>
        <article><span>WATCHDOG</span><p>The KL25Z watchdog resets a stalled main loop. It is not an emergency stop and does not disconnect the servo supply.</p></article>
        <article><span>CALIBRATION GATE</span><p>All five channels start disabled. Pulse limits and gesture endpoints are configuration values, not measured joint angles.</p></article>
      </div>
      <details className="protocol-reference">
        <summary>Inspect the ASCII command set</summary>
        <div className="protocol-command-grid">{COMMANDS.map(([command, description]) => <div key={command}><code>{command}</code><p>{description}</p></div>)}</div>
        <p className="protocol-warning">These examples are reference text only. No command can be sent from this website, and the protocol has not been tested on physical boards in this environment.</p>
      </details>
    </section>
  );
}
