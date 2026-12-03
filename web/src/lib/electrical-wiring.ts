export type WiringFocus =
  | "all"
  | "esp32"
  | "kl25z"
  | "thumb"
  | "index"
  | "middle"
  | "ring"
  | "pinky"
  | "power"
  | "ground";

export type WiringView = "system" | "communication" | "actuators" | "power";
export type WiringGroup = "communication" | "actuator" | "power";

export interface WiringConnection {
  id: string;
  focus: WiringFocus;
  group: WiringGroup;
  component: string;
  source: string;
  destination: string;
  kl25: string;
  esp32: string;
  signal: string;
  purpose: string;
  warning: string;
}

export const WIRING_CONNECTIONS: readonly WiringConnection[] = [
  {
    id: "uart-tx",
    focus: "esp32",
    group: "communication",
    component: "ESP32 to KL25Z UART",
    source: "ESP32 GPIO17 / UART2 TX",
    destination: "KL25Z PTE1 / UART1 RX / J2-20",
    kl25: "PTE1 / UART1_RX / J2-20",
    esp32: "GPIO17 / UART2_TX",
    signal: "UART / 3.3 V TTL / 115200 8N1",
    purpose: "Commands and heartbeat from ESP32 to the controller",
    warning: "Cross TX to RX. Do not connect 5 V UART logic.",
  },
  {
    id: "uart-rx",
    focus: "esp32",
    group: "communication",
    component: "KL25Z to ESP32 UART",
    source: "KL25Z PTE0 / UART1 TX / J2-18",
    destination: "ESP32 GPIO16 / UART2 RX",
    kl25: "PTE0 / UART1_TX / J2-18",
    esp32: "GPIO16 / UART2_RX",
    signal: "UART / 3.3 V TTL / 115200 8N1",
    purpose: "Responses from the controller to the ESP32 bridge",
    warning: "Cross TX to RX and keep the grounds common.",
  },
  {
    id: "pwm-thumb",
    focus: "thumb",
    group: "actuator",
    component: "Thumb / SG90 0",
    source: "KL25Z PTC1 / TPM0_CH0 / J10-12",
    destination: "SG90 0 / thumb / SIG",
    kl25: "PTC1 / TPM0_CH0 / J10-12",
    esp32: "Not connected",
    signal: "PWM / 3.3 V logic / nominal 50 Hz",
    purpose: "Independent pulse signal for the thumb servo",
    warning: "Signal comes from KL25Z; servo V+ uses external 5 V.",
  },
  {
    id: "pwm-index",
    focus: "index",
    group: "actuator",
    component: "Index / SG90 1",
    source: "KL25Z PTC2 / TPM0_CH1 / J10-10",
    destination: "SG90 1 / index / SIG",
    kl25: "PTC2 / TPM0_CH1 / J10-10",
    esp32: "Not connected",
    signal: "PWM / 3.3 V logic / nominal 50 Hz",
    purpose: "Independent pulse signal for the index servo",
    warning: "Signal comes from KL25Z; servo V+ uses external 5 V.",
  },
  {
    id: "pwm-middle",
    focus: "middle",
    group: "actuator",
    component: "Middle / SG90 2",
    source: "KL25Z PTC3 / TPM0_CH2 / J1-5",
    destination: "SG90 2 / middle / SIG",
    kl25: "PTC3 / TPM0_CH2 / J1-5",
    esp32: "Not connected",
    signal: "PWM / 3.3 V logic / nominal 50 Hz",
    purpose: "Independent pulse signal for the middle servo",
    warning: "Signal comes from KL25Z; servo V+ uses external 5 V.",
  },
  {
    id: "pwm-ring",
    focus: "ring",
    group: "actuator",
    component: "Ring / SG90 3",
    source: "KL25Z PTC4 / TPM0_CH3 / J1-7",
    destination: "SG90 3 / ring / SIG",
    kl25: "PTC4 / TPM0_CH3 / J1-7",
    esp32: "Not connected",
    signal: "PWM / 3.3 V logic / nominal 50 Hz",
    purpose: "Independent pulse signal for the ring servo",
    warning: "Signal comes from KL25Z; servo V+ uses external 5 V.",
  },
  {
    id: "pwm-pinky",
    focus: "pinky",
    group: "actuator",
    component: "Pinky / SG90 4",
    source: "KL25Z PTE31 / TPM0_CH4 / J2-13",
    destination: "SG90 4 / pinky / SIG",
    kl25: "PTE31 / TPM0_CH4 / J2-13",
    esp32: "Not connected",
    signal: "PWM / 3.3 V logic / nominal 50 Hz",
    purpose: "Independent pulse signal for the pinky servo",
    warning: "Use PTE31 for CH4. PTC8 exposes TPM0_CH6 on this MCU.",
  },
  {
    id: "servo-power",
    focus: "power",
    group: "power",
    component: "External servo supply",
    source: "Regulated external +5 V",
    destination: "V+ leads on all five SG90s",
    kl25: "No positive rail connection",
    esp32: "No positive rail connection",
    signal: "Servo supply / +5 V",
    purpose: "Powers the five servo motors independently of the boards",
    warning: "Never source servo current from a board pin, USB, 3V3, or VIN.",
  },
  {
    id: "common-ground",
    focus: "ground",
    group: "power",
    component: "Common ground reference",
    source: "ESP32 GND / KL25Z GND / supply GND",
    destination: "Shared 0 V reference for UART, PWM, and servos",
    kl25: "GND",
    esp32: "GND",
    signal: "Ground / 0 V",
    purpose: "Provides the shared logic and servo power reference",
    warning: "Join grounds with power off. Keep servo +5 V separate from board rails.",
  },
  {
    id: "kl25-usb",
    focus: "kl25z",
    group: "power",
    component: "FRDM-KL25Z board power",
    source: "Board-specific USB input / OpenSDA",
    destination: "FRDM-KL25Z board",
    kl25: "OpenSDA micro-USB",
    esp32: "Not connected",
    signal: "Board power / debug VCOM",
    purpose: "Powers and programs the KL25Z board",
    warning: "The USB rail is not the SG90 supply.",
  },
  {
    id: "esp-usb",
    focus: "esp32",
    group: "power",
    component: "ESP32 Dev board power",
    source: "Board-specific USB input",
    destination: "ESP32 Dev board",
    kl25: "Not connected",
    esp32: "Board USB input",
    signal: "Board power / serial console",
    purpose: "Powers the ESP32 and exposes its console",
    warning: "Board revisions differ; follow the actual board's power input.",
  },
];

export function isConnectionHighlighted(
  connection: WiringConnection,
  focus: WiringFocus,
): boolean {
  if (focus === "all") return true;
  if (focus === "ground") return connection.id === "common-ground";
  if (focus === "power") return connection.group === "power";
  if (focus === "esp32") {
    return connection.group === "communication" || connection.id === "esp-usb" || connection.id === "common-ground";
  }
  if (focus === "kl25z") {
    return connection.group === "communication" || connection.group === "actuator" || connection.id === "kl25-usb" || connection.id === "common-ground";
  }
  return connection.focus === focus || connection.id === "common-ground";
}

export function getConnectionsForFocus(focus: WiringFocus): readonly WiringConnection[] {
  return WIRING_CONNECTIONS.filter((connection) => isConnectionHighlighted(connection, focus));
}

export function getWiringConnections(
  view: WiringView,
  focus: WiringFocus = "all",
): readonly WiringConnection[] {
  const inView = WIRING_CONNECTIONS.filter((connection) => {
    if (view === "system") return true;
    if (view === "communication") return connection.group === "communication" || connection.id === "common-ground";
    if (view === "actuators") return connection.group === "actuator" || connection.id === "common-ground";
    return connection.group === "power";
  });

  return focus === "all"
    ? inView
    : inView.filter((connection) => isConnectionHighlighted(connection, focus));
}
