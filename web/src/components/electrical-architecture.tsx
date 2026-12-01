"use client";

import { useMemo, useState } from "react";
import { getConnectionsForFocus, type WiringFocus } from "@/lib/electrical-wiring";

const FOCUSES: { id: WiringFocus; label: string }[] = [
  { id: "all", label: "Full system" },
  { id: "esp32", label: "ESP32" },
  { id: "kl25z", label: "FRDM-KL25Z" },
  { id: "thumb", label: "Thumb" },
  { id: "index", label: "Index" },
  { id: "middle", label: "Middle" },
  { id: "ring", label: "Ring" },
  { id: "pinky", label: "Pinky" },
  { id: "power", label: "Servo supply" },
  { id: "ground", label: "Common ground" },
];

const SERVO_NODES = [
  { id: "thumb", name: "SG90 0 · Thumb", y: 67 },
  { id: "index", name: "SG90 1 · Index", y: 132 },
  { id: "middle", name: "SG90 2 · Middle", y: 197 },
  { id: "ring", name: "SG90 3 · Ring", y: 262 },
  { id: "pinky", name: "SG90 4 · Pinky", y: 327 },
] as const;

type WireKind = "uart-tx" | "uart-rx" | "pwm" | "power" | "ground";

function focusPath(focus: WiringFocus | "uart", selected: WiringFocus, kind: WireKind): string {
  const active = selected === focus ||
    (selected === "kl25z" && (focus === "uart" || ["thumb", "index", "middle", "ring", "pinky"].includes(focus))) ||
    (selected === "esp32" && focus === "uart");
  const selectionState = selected === "all" ? "" : active ? " is-highlighted" : " is-dimmed";
  return `wiring-connection ${kind}${selectionState}`;
}

export function ElectricalArchitecture() {
  const [selected, setSelected] = useState<WiringFocus>("all");
  const connections = useMemo(() => getConnectionsForFocus(selected), [selected]);
  const selectedDescription = selected === "all"
    ? "The ESP32 forwards commands over UART. The KL25Z validates the protocol and controls five independent TPM0 PWM outputs. Servo power stays on a separate regulated 5 V rail."
    : connections.map((connection) => `${connection.component}: ${connection.purpose}.`).join(" ");

  return (
    <section className="electrical-architecture" aria-labelledby="electrical-title">
      <div className="technical-section-head">
        <div><span className="tech-kicker">ELECTRICAL ARCHITECTURE · CODE-ALIGNED</span><h2 id="electrical-title">One bridge. Five outputs.</h2></div>
        <p>Explore the documented pin map. It reflects source configuration, not a completed bench test or validated physical harness.</p>
      </div>

      <div className="wiring-focus-list" role="group" aria-label="Select a wiring component to highlight">
        {FOCUSES.map((item) => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.label}</button>)}
      </div>

      <div className="wiring-diagram-scroll" tabIndex={0} aria-label="Scrollable TUKI wiring diagram">
        <svg className="wiring-diagram" viewBox="0 0 1120 620" role="img" aria-labelledby="wiring-svg-title wiring-svg-description">
          <title id="wiring-svg-title">ESP32 to FRDM-KL25Z and five SG90 connection diagram</title>
          <desc id="wiring-svg-description">The boards use their own USB power and a crossed 115200 baud UART. The KL25Z drives five separate PWM signal wires. A separate regulated five volt supply powers the servos; all grounds are shared.</desc>
          <defs>
            <marker id="wiring-arrow-blue" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" /></marker>
            <marker id="wiring-arrow-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" /></marker>
          </defs>
          <rect className="wiring-card wiring-board" x="35" y="85" width="265" height="230" rx="14" />
          <text className="wiring-title" x="58" y="120">ESP32 Dev · classic</text>
          <text className="wiring-copy" x="58" y="148">UART2 · 115200 · 8N1</text>
          <text className="wiring-mono" x="58" y="182">GPIO17 TX → KL PTE1 RX</text>
          <text className="wiring-mono" x="58" y="211">GPIO16 RX ← KL PTE0 TX</text>
          <text className="wiring-copy" x="58" y="258">Board powered by USB</text>
          <text className="wiring-copy" x="58" y="285">GND joins common reference</text>

          <rect className="wiring-card wiring-board" x="365" y="55" width="310" height="345" rx="14" />
          <text className="wiring-title" x="390" y="91">NXP FRDM-KL25Z</text>
          <text className="wiring-copy" x="390" y="119">MKL25Z128 · UART1 / TPM0</text>
          <text className="wiring-mono" x="390" y="151">UART RX · PTE1 · J2-20</text>
          <text className="wiring-mono" x="390" y="177">UART TX · PTE0 · J2-18</text>
          <line className="wiring-rule" x1="390" y1="195" x2="650" y2="195" />
          <text className="wiring-copy" x="390" y="219">Five channels · 50 Hz · 20 ms</text>
          <text className="wiring-mono" x="390" y="247">CH0 PTC1 · J10-12</text>
          <text className="wiring-mono" x="390" y="273">CH1 PTC2 · J10-10</text>
          <text className="wiring-mono" x="390" y="299">CH2 PTC3 · J1-5</text>
          <text className="wiring-mono" x="390" y="325">CH3 PTC4 · J1-7</text>
          <text className="wiring-mono" x="390" y="351">CH4 PTE31 · J2-13</text>
          <text className="wiring-note" x="390" y="380">All servo channels start disabled.</text>

          <path className={focusPath("uart", selected, "uart-tx")} d="M300 182H334V151H365" markerEnd="url(#wiring-arrow-blue)" />
          <path className={focusPath("uart", selected, "uart-rx")} d="M365 177H334V211H300" markerEnd="url(#wiring-arrow-green)" />
          <text className="wiring-line-label" x="306" y="136">TX → RX</text>
          <text className="wiring-line-label" x="306" y="235">TX → RX</text>

          {SERVO_NODES.map((servo, index) => {
            const klY = 247 + index * 26;
            const servoY = servo.y + 24;
            return <g key={servo.id}>
              <path className={focusPath(servo.id, selected, "pwm")} d={`M675 ${klY}H728V${servoY}H785`} />
              <rect className="wiring-card wiring-servo" x="785" y={servo.y} width="285" height="48" rx="9" />
              <circle className="wiring-servo-signal" cx="806" cy={servoY} r="6" />
              <text className="wiring-title wiring-servo-name" x="824" y={servo.y + 21}>{servo.name}</text>
              <text className="wiring-copy" x="824" y={servo.y + 38}>PWM signal · external 5 V · GND</text>
              <path className={focusPath("ground", selected, "ground")} d={`M1070 ${servoY}H1098V560`} />
            </g>;
          })}

          <rect className="wiring-card wiring-power" x="785" y="405" width="285" height="82" rx="12" />
          <text className="wiring-title" x="808" y="436">External regulated supply</text>
          <text className="wiring-mono wiring-red" x="808" y="461">+5 V → SG90 V+ leads only</text>
          <path className={focusPath("power", selected, "power")} d="M1045 405V385H1090V91H1070" />
          {[156, 221, 286, 351].map((y) => <path key={y} className={focusPath("power", selected, "power")} d={`M1090 ${y}H1070`} />)}
          <text className="wiring-line-label" x="1001" y="397">servo +5 V</text>

          <path className={focusPath("ground", selected, "ground")} d="M45 560H1098" />
          <path className={focusPath("ground", selected, "ground")} d="M120 315V560M520 400V560M1070 470H1098V560" />
          <text className="wiring-ground-label" x="45" y="593">Common GND · ESP32 + KL25Z + external servo supply</text>
          <text className="wiring-warning" x="785" y="516">Never power SG90s from board 3V3, USB, or VIN.</text>
          <text className="wiring-warning" x="785" y="537">USB powers the two boards separately.</text>
        </svg>
      </div>

      <div className="wiring-legend" aria-label="Wire color key">
        <span className="legend-uart-tx">ESP32 TX to KL25Z RX</span>
        <span className="legend-uart-rx">KL25Z TX to ESP32 RX</span>
        <span className="legend-pwm">PWM signal · 3.3 V logic</span>
        <span className="legend-power">Servo supply · +5 V</span>
        <span className="legend-ground">Common ground</span>
      </div>

      <div className="wiring-selection-summary" aria-live="polite"><span>SELECTED · {FOCUSES.find((item) => item.id === selected)?.label.toUpperCase()}</span><p>{selectedDescription}</p></div>

      <div className="wiring-table-wrap">
        <table className="wiring-table">
          <thead><tr><th>Component</th><th>KL25Z pin</th><th>ESP32 pin</th><th>Signal</th><th>Function / caution</th></tr></thead>
          <tbody>{connections.map((connection) => <tr key={connection.id}>
            <th scope="row">{connection.component}</th><td>{connection.kl25}</td><td>{connection.esp32}</td><td>{connection.signal}</td><td>{connection.purpose}<small>{connection.warning}</small></td>
          </tr>)}</tbody>
        </table>
      </div>

      <div className="wiring-bottom-row">
        <p><b>Power:</b> one ESP32 Dev, one FRDM-KL25Z, up to five SG90, an external regulated 5 V servo supply, wiring and a multimeter. Select one servo only for the first motion test. Current capacity must be checked against the actual servos; this project has no measured current figure.</p>
        <a className="text-link" href="/images/tuki-wiring.svg" download="tuki-wiring.svg">Download the presentation SVG</a>
      </div>
      <p className="wiring-validation-note">Pin assignments match `firmware/kl25z/src/servo_pwm.c` and `firmware/kl25z/src/uart_link.c`. Reference diagrams do not prove continuity, voltage levels, timing, or physical board operation.</p>
    </section>
  );
}
