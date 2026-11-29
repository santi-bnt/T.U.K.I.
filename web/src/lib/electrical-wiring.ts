export type WiringFocus = "all" | "esp32" | "kl25z" | "thumb" | "index" | "middle" | "ring" | "pinky" | "power" | "ground";

export interface WiringConnection {
  id: string;
  focus: WiringFocus;
  component: string;
  kl25: string;
  esp32: string;
  signal: string;
  purpose: string;
  warning: string;
}

export const WIRING_CONNECTIONS: readonly WiringConnection[] = [
  { id: "uart-tx", focus: "esp32", component: "ESP32 to KL25Z UART", kl25: "PTE1 / UART1_RX / J2-20", esp32: "GPIO17 / UART2_TX", signal: "UART · 3.3 V TTL · 115200 8N1", purpose: "ESP32 command and heartbeat transmit", warning: "Cross TX to RX; do not connect 5 V UART." },
  { id: "uart-rx", focus: "esp32", component: "KL25Z to ESP32 UART", kl25: "PTE0 / UART1_TX / J2-18", esp32: "GPIO16 / UART2_RX", signal: "UART · 3.3 V TTL · 115200 8N1", purpose: "KL25Z responses to the ESP32 bridge", warning: "Cross TX to RX; keep a common ground." },
  { id: "pwm-thumb", focus: "thumb", component: "Thumb · SG90 0", kl25: "PTC1 / TPM0_CH0 / J10-12", esp32: "—", signal: "PWM · 3.3 V logic · nominal 50 Hz", purpose: "Independent pulse output for thumb servo", warning: "Signal only from KL25Z; servo V+ uses external 5 V." },
  { id: "pwm-index", focus: "index", component: "Index · SG90 1", kl25: "PTC2 / TPM0_CH1 / J10-10", esp32: "—", signal: "PWM · 3.3 V logic · nominal 50 Hz", purpose: "Independent pulse output for index servo", warning: "Signal only from KL25Z; servo V+ uses external 5 V." },
  { id: "pwm-middle", focus: "middle", component: "Middle · SG90 2", kl25: "PTC3 / TPM0_CH2 / J1-5", esp32: "—", signal: "PWM · 3.3 V logic · nominal 50 Hz", purpose: "Independent pulse output for middle servo", warning: "Signal only from KL25Z; servo V+ uses external 5 V." },
  { id: "pwm-ring", focus: "ring", component: "Ring · SG90 3", kl25: "PTC4 / TPM0_CH3 / J1-7", esp32: "—", signal: "PWM · 3.3 V logic · nominal 50 Hz", purpose: "Independent pulse output for ring servo", warning: "Signal only from KL25Z; servo V+ uses external 5 V." },
  { id: "pwm-pinky", focus: "pinky", component: "Pinky · SG90 4", kl25: "PTE31 / TPM0_CH4 / J2-13", esp32: "—", signal: "PWM · 3.3 V logic · nominal 50 Hz", purpose: "Independent pulse output for pinky servo", warning: "PTC8 is TPM0_CH6, not CH4. Use PTE31 for servo 4." },
  { id: "servo-power", focus: "power", component: "External servo supply", kl25: "No positive rail connection", esp32: "No positive rail connection", signal: "Regulated +5 V", purpose: "Powers SG90 V+ leads only", warning: "Never feed servo power from a dev-board pin or USB rail." },
  { id: "common-ground", focus: "ground", component: "Common signal reference", kl25: "GND", esp32: "GND", signal: "Ground / 0 V reference", purpose: "Common return for UART and PWM logic", warning: "Join grounds with power off; keep servo +5 V separate." },
  { id: "kl25-usb", focus: "kl25z", component: "FRDM-KL25Z board power", kl25: "OpenSDA micro-USB", esp32: "—", signal: "USB board power / debug VCOM", purpose: "Powers and programs the KL25Z board", warning: "The USB rail is not the SG90 supply." },
  { id: "esp-usb", focus: "esp32", component: "ESP32 Dev board power", kl25: "—", esp32: "Board USB input", signal: "USB board power / serial console", purpose: "Powers the ESP32 and exposes its console", warning: "Board revisions differ; follow the actual board's power input." },
];

export function getConnectionsForFocus(focus: WiringFocus): readonly WiringConnection[] {
  if (focus === "all") return WIRING_CONNECTIONS;
  if (focus === "kl25z") {
    return WIRING_CONNECTIONS.filter((connection) => connection.id.startsWith("uart-") || connection.id.startsWith("pwm-") || connection.id === "kl25-usb" || connection.focus === "ground");
  }
  if (focus === "esp32") {
    return WIRING_CONNECTIONS.filter((connection) => connection.id.startsWith("uart-") || connection.id === "esp-usb" || connection.focus === "ground");
  }
  return WIRING_CONNECTIONS.filter((connection) => connection.focus === focus || connection.focus === "ground");
}
