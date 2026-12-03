"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, ArrowRight, Download } from "lucide-react";
import {
  getWiringConnections,
  isConnectionHighlighted,
  type WiringFocus,
  type WiringView,
} from "@/lib/electrical-wiring";

const VIEWS: { id: WiringView; label: string; description: string }[] = [
  { id: "system", label: "System", description: "Command path, five PWM outputs, and the separate servo supply." },
  { id: "communication", label: "Communication", description: "Crossed 3.3 V UART signals between the ESP32 and KL25Z." },
  { id: "actuators", label: "Servo outputs", description: "Five independent TPM0 PWM signals, one per SG90." },
  { id: "power", label: "Power & ground", description: "Separate board power, external servo power, and shared ground." },
];

const FOCUSES: { id: WiringFocus; label: string }[] = [
  { id: "all", label: "All connections" },
  { id: "esp32", label: "ESP32 Dev" },
  { id: "kl25z", label: "FRDM-KL25Z" },
  { id: "thumb", label: "Thumb / SG90 0" },
  { id: "index", label: "Index / SG90 1" },
  { id: "middle", label: "Middle / SG90 2" },
  { id: "ring", label: "Ring / SG90 3" },
  { id: "pinky", label: "Pinky / SG90 4" },
  { id: "power", label: "Servo supply" },
  { id: "ground", label: "Common ground" },
];

const GROUP_LABELS = {
  communication: "UART",
  actuator: "PWM",
  power: "POWER",
} as const;

export function ElectricalArchitecture() {
  const [view, setView] = useState<WiringView>("system");
  const [selected, setSelected] = useState<WiringFocus>("all");
  const viewConnections = useMemo(() => getWiringConnections(view), [view]);
  const tableConnections = useMemo(() => getWiringConnections(view, selected), [view, selected]);
  const viewDescription = VIEWS.find((item) => item.id === view)?.description;
  const selectionLabel = FOCUSES.find((item) => item.id === selected)?.label ?? "All connections";

  return (
    <section className="electrical-architecture" aria-labelledby="electrical-title">
      <div className="technical-section-head">
        <div>
          <span className="tech-kicker">ELECTRICAL ARCHITECTURE / CODE-ALIGNED</span>
          <h2 id="electrical-title">One bridge. Five outputs.</h2>
        </div>
        <p>Follow the command path and inspect the implemented pin map. This reference does not claim a completed bench test or physical harness.</p>
      </div>

      <div className="wiring-overview" aria-label="TUKI electrical architecture overview">
        <div className="wiring-overview-flow">
          <article className="wiring-overview-node node-communications">
            <span>COMMUNICATIONS</span>
            <h3>ESP32 Dev</h3>
            <p>Receives commands and bridges the UART link.</p>
            <small>GPIO17 TX / GPIO16 RX</small>
          </article>
          <div className="wiring-overview-link is-bidirectional" aria-label="Crossed UART, 115200 baud, 8N1">
            <span>UART / 115200 / 8N1</span>
            <ArrowLeftRight aria-hidden="true" size={19} />
          </div>
          <article className="wiring-overview-node node-controller">
            <span>CONTROL</span>
            <h3>NXP FRDM-KL25Z</h3>
            <p>Validates commands and generates five TPM0 outputs.</p>
            <small>3.3 V logic / all channels start disabled</small>
          </article>
          <div className="wiring-overview-link" aria-label="Five independent PWM signals">
            <span>5 × PWM</span>
            <ArrowRight aria-hidden="true" size={19} />
          </div>
          <article className="wiring-overview-node node-actuators">
            <span>ACTUATORS</span>
            <h3>5 × SG90</h3>
            <p>One signal output for each finger.</p>
            <small>Thumb · Index · Middle · Ring · Pinky</small>
          </article>
        </div>

        <div className="wiring-overview-rails">
          <article className="wiring-rail-card rail-servo-power">
            <span className="rail-symbol" aria-hidden="true">+</span>
            <div><small>ACTUATOR SUPPLY</small><b>Regulated external 5 V</b><span>Feeds SG90 V+ leads only</span></div>
          </article>
          <article className="wiring-rail-card rail-board-power">
            <span className="rail-symbol" aria-hidden="true">USB</span>
            <div><small>BOARD POWER</small><b>Each board uses its own USB input</b><span>Do not route servo +5 V through either board.</span></div>
          </article>
          <p className="wiring-common-ground"><span aria-hidden="true" /> Common ground: ESP32, KL25Z, external supply, and SG90 returns</p>
        </div>
      </div>

      <div className="wiring-inspector">
        <div className="wiring-inspector-heading">
          <div><span className="tech-kicker">CONNECTION DETAIL</span><h3>Inspect the wiring.</h3></div>
          <label className="wiring-focus-select">Highlight
            <select value={selected} onChange={(event) => setSelected(event.target.value as WiringFocus)} aria-label="Highlight a board, servo, or power connection">
              {FOCUSES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>

        <div className="wiring-view-switch" role="group" aria-label="Choose a wiring diagram view">
          {VIEWS.map((item) => (
            <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>
              {item.label}
            </button>
          ))}
        </div>

        <p className="wiring-view-description" aria-live="polite">{viewDescription}</p>

        <div className="wiring-route-list" aria-label="Selectable electrical routes">
          {viewConnections.map((connection) => {
            const highlighted = isConnectionHighlighted(connection, selected);
            const isDimmed = selected !== "all" && !highlighted;
            return (
              <button
                className={`wiring-route wiring-route-${connection.group}${highlighted && selected !== "all" ? " is-highlighted" : ""}${isDimmed ? " is-dimmed" : ""}`}
                data-wire-id={connection.id}
                key={connection.id}
                type="button"
                aria-pressed={selected !== "all" && highlighted}
                onClick={() => setSelected(connection.focus)}
              >
                <span className="wiring-route-name"><small>{GROUP_LABELS[connection.group]}</small><b>{connection.component}</b></span>
                <span className="wiring-route-source"><small>FROM</small><b>{connection.source}</b></span>
                <span className="wiring-route-arrow" aria-hidden="true"><i /></span>
                <span className="wiring-route-destination"><small>TO</small><b>{connection.destination}</b></span>
                <span className="wiring-route-signal">{connection.signal}</span>
              </button>
            );
          })}
          {viewConnections.length === 0 && <p className="wiring-empty-state">No routes are available for this view.</p>}
        </div>

        <div className="wiring-selection-summary" aria-live="polite">
          <span>TABLE / {selectionLabel.toUpperCase()}</span>
          <p>{tableConnections.length} matching {tableConnections.length === 1 ? "connection" : "connections"} in this view. Selecting a route highlights it and filters the pin table below.</p>
        </div>

        <p className="wiring-table-hint">Swipe or scroll horizontally to inspect every pin column.</p>
        <div className="wiring-table-wrap" tabIndex={0} aria-label="Scrollable connection pin table">
          <table className="wiring-table">
            <thead><tr><th>Connection</th><th>KL25Z pin</th><th>ESP32 pin</th><th>Signal</th><th>Function / caution</th></tr></thead>
            <tbody>{tableConnections.map((connection) => (
              <tr key={connection.id} data-wire-id={connection.id}>
                <th scope="row">{connection.component}</th>
                <td>{connection.kl25}</td>
                <td>{connection.esp32}</td>
                <td>{connection.signal}</td>
                <td>{connection.purpose}<small>{connection.warning}</small></td>
              </tr>
            ))}</tbody>
          </table>
          {tableConnections.length === 0 && <p className="wiring-empty-state">No connections match this component in the selected view. Choose System to inspect every route.</p>}
        </div>
      </div>

      <div className="wiring-safety-grid" aria-label="Electrical safety notes">
        <p><b>Separate rails.</b> The boards use their own USB inputs. The external 5 V supply powers only the servo V+ leads.</p>
        <p><b>Common reference.</b> Join the grounds with power off so UART and PWM signals have a shared 0 V reference.</p>
        <p><b>Verify current.</b> Size the external supply for the actual servos; this project has no measured current figure.</p>
      </div>

      <div className="wiring-bottom-row">
        <p>Pin assignments match <code>firmware/kl25z/src/servo_pwm.c</code> and <code>uart_link.c</code>. The code keeps all five servo channels disabled by default.</p>
        <a className="text-link" href="/images/tuki-wiring.svg" download="tuki-wiring.svg"><Download size={14} aria-hidden="true" /> Download wiring SVG</a>
      </div>
      <p className="wiring-validation-note">This reference does not verify continuity, electrical timing, board operation, current capacity, or physical servo behavior. For the first physical check, keep servos disconnected, verify UART and ground, then proceed with one servo only after reviewing its calibration.</p>
    </section>
  );
}
