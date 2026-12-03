import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getConnectionsForFocus,
  getWiringConnections,
  isConnectionHighlighted,
  WIRING_CONNECTIONS,
} from "@/lib/electrical-wiring";

const servoPwmSource = readFileSync(
  resolve(process.cwd(), "../firmware/kl25z/src/servo_pwm.c"),
  "utf8",
);
const uartSource = readFileSync(
  resolve(process.cwd(), "../firmware/kl25z/src/uart_link.c"),
  "utf8",
);
const espPinsSource = readFileSync(
  resolve(process.cwd(), "../firmware/esp32/include/board_pins.h"),
  "utf8",
);
const svgSource = readFileSync(
  resolve(process.cwd(), "public/images/tuki-wiring.svg"),
  "utf8",
);

describe("firmware-aligned electrical connection reference", () => {
  it("documents the crossed UART pins, mux, and serial format used by both boards", () => {
    expect(WIRING_CONNECTIONS.find((connection) => connection.id === "uart-tx")).toMatchObject({
      kl25: "PTE1 / UART1_RX / J2-20",
      esp32: "GPIO17 / UART2_TX",
      signal: "UART / 3.3 V TTL / 115200 8N1",
    });
    expect(WIRING_CONNECTIONS.find((connection) => connection.id === "uart-rx")).toMatchObject({
      kl25: "PTE0 / UART1_TX / J2-18",
      esp32: "GPIO16 / UART2_RX",
    });

    expect(uartSource).toContain("PORT_SetPinMux(PORTE, 0u, kPORT_MuxAlt3)");
    expect(uartSource).toContain("PORT_SetPinMux(PORTE, 1u, kPORT_MuxAlt3)");
    expect(uartSource).toContain("config.baudRate_Bps = 115200u");
    expect(espPinsSource).toContain("#define TUKI_UART2_RX_GPIO 16");
    expect(espPinsSource).toContain("#define TUKI_UART2_TX_GPIO 17");
    expect(espPinsSource).toContain("#define TUKI_UART_BAUD 115200UL");
  });

  it("has five independent PWM outputs that match the firmware port, pin, channel, and mux arrays", () => {
    const pwm = WIRING_CONNECTIONS.filter((connection) => connection.id.startsWith("pwm-"));
    expect(pwm).toHaveLength(5);
    expect(pwm.map((connection) => connection.kl25)).toEqual([
      "PTC1 / TPM0_CH0 / J10-12",
      "PTC2 / TPM0_CH1 / J10-10",
      "PTC3 / TPM0_CH2 / J1-5",
      "PTC4 / TPM0_CH3 / J1-7",
      "PTE31 / TPM0_CH4 / J2-13",
    ]);

    const ports = servoPwmSource.match(/kServoPorts\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const pins = servoPwmSource.match(/kServoPins\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const channels = servoPwmSource.match(/kServoChannels\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const mux = servoPwmSource.match(/kServoMux\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];

    expect(ports?.split(",").map((value) => value.trim())).toEqual([
      "PORTC", "PORTC", "PORTC", "PORTC", "PORTE",
    ]);
    expect(pins?.split(",").map((value) => Number.parseInt(value.trim(), 10))).toEqual([1, 2, 3, 4, 31]);
    expect(channels?.split(",").map((value) => Number.parseInt(value.trim(), 10))).toEqual([0, 1, 2, 3, 4]);
    expect(mux?.split(",").map((value) => value.trim())).toEqual([
      "kPORT_MuxAlt4", "kPORT_MuxAlt4", "kPORT_MuxAlt4", "kPORT_MuxAlt4", "kPORT_MuxAlt3",
    ]);
    expect(pwm[4].warning).toContain("PTC8 exposes TPM0_CH6");
  });

  it("keeps servo V+ isolated from the positive rails of both development boards", () => {
    const power = WIRING_CONNECTIONS.find((connection) => connection.id === "servo-power");
    expect(power?.kl25).toBe("No positive rail connection");
    expect(power?.esp32).toBe("No positive rail connection");
    expect(power?.source).toBe("Regulated external +5 V");
    expect(power?.warning).toContain("Never source servo current from a board pin");
  });

  it("filters the pin table to the selected component while retaining the shared ground reference", () => {
    expect(getConnectionsForFocus("pinky").map((connection) => connection.id)).toEqual([
      "pwm-pinky", "common-ground",
    ]);
    expect(getConnectionsForFocus("esp32").map((connection) => connection.id)).toEqual([
      "uart-tx", "uart-rx", "common-ground", "esp-usb",
    ]);
    expect(getConnectionsForFocus("kl25z")).toHaveLength(9);
    expect(getConnectionsForFocus("all")).toHaveLength(WIRING_CONNECTIONS.length);
  });

  it("switches among communication, actuator, and power views without changing the source data", () => {
    expect(getWiringConnections("communication").map((connection) => connection.id)).toEqual([
      "uart-tx", "uart-rx", "common-ground",
    ]);
    expect(getWiringConnections("actuators").map((connection) => connection.id)).toEqual([
      "pwm-thumb", "pwm-index", "pwm-middle", "pwm-ring", "pwm-pinky", "common-ground",
    ]);
    expect(getWiringConnections("power").map((connection) => connection.id)).toEqual([
      "servo-power", "common-ground", "kl25-usb", "esp-usb",
    ]);
    expect(getWiringConnections("actuators", "index").map((connection) => connection.id)).toEqual([
      "pwm-index", "common-ground",
    ]);
    expect(isConnectionHighlighted(WIRING_CONNECTIONS[4], "middle")).toBe(true);
    expect(isConnectionHighlighted(WIRING_CONNECTIONS[4], "index")).toBe(false);
  });

  it("keeps the presentation SVG aligned with every firmware PWM pin", () => {
    const pwm = WIRING_CONNECTIONS.filter((connection) => connection.id.startsWith("pwm-"));
    for (const connection of pwm) expect(svgSource).toContain(connection.kl25);
    expect(svgSource).toContain("GPIO17 TX");
    expect(svgSource).toContain("GPIO16 RX");
    expect(svgSource).toContain("115200 baud");
    expect(svgSource).toContain("external regulated 5 V rail");
  });
});
