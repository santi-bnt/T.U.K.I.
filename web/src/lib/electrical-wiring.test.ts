import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getConnectionsForFocus, WIRING_CONNECTIONS } from "@/lib/electrical-wiring";

const servoPwmSource = readFileSync(
  resolve(process.cwd(), "../firmware/kl25z/src/servo_pwm.c"),
  "utf8",
);

describe("firmware-aligned electrical connection reference", () => {
  it("documents the crossed UART pins and rate used by the firmware", () => {
    expect(WIRING_CONNECTIONS.find((connection) => connection.id === "uart-tx")).toMatchObject({
      kl25: "PTE1 / UART1_RX / J2-20",
      esp32: "GPIO17 / UART2_TX",
      signal: "UART · 3.3 V TTL · 115200 8N1",
    });
    expect(WIRING_CONNECTIONS.find((connection) => connection.id === "uart-rx")).toMatchObject({
      kl25: "PTE0 / UART1_TX / J2-18",
      esp32: "GPIO16 / UART2_RX",
    });
  });

  it("has five independent PWM channels and routes servo four through PTE31", () => {
    const pwm = WIRING_CONNECTIONS.filter((connection) => connection.id.startsWith("pwm-"));
    expect(pwm).toHaveLength(5);
    expect(pwm.map((connection) => connection.kl25)).toEqual([
      "PTC1 / TPM0_CH0 / J10-12",
      "PTC2 / TPM0_CH1 / J10-10",
      "PTC3 / TPM0_CH2 / J1-5",
      "PTC4 / TPM0_CH3 / J1-7",
      "PTE31 / TPM0_CH4 / J2-13",
    ]);
    expect(pwm[4].warning).toContain("PTC8 is TPM0_CH6");
  });

  it("keeps the pinky wiring table aligned with the KL25Z firmware pin mux", () => {
    const ports = servoPwmSource.match(/kServoPorts\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const pins = servoPwmSource.match(/kServoPins\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const channels = servoPwmSource.match(/kServoChannels\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];
    const mux = servoPwmSource.match(/kServoMux\[TUKI_SERVO_COUNT\]\s*=\s*\{([^}]+)\}/)?.[1];

    expect(ports).toBeDefined();
    expect(pins).toBeDefined();
    expect(channels).toBeDefined();
    expect(mux).toBeDefined();
    expect(ports?.split(",").map((value) => value.trim())).toEqual([
      "PORTC", "PORTC", "PORTC", "PORTC", "PORTE",
    ]);
    expect(pins?.split(",").map((value) => Number.parseInt(value.trim(), 10))).toEqual([1, 2, 3, 4, 31]);
    expect(channels?.split(",").map((value) => Number.parseInt(value.trim(), 10))).toEqual([0, 1, 2, 3, 4]);
    expect(mux).toContain("kPORT_MuxAlt3");
    expect(WIRING_CONNECTIONS.find((connection) => connection.id === "pwm-pinky")?.kl25)
      .toBe("PTE31 / TPM0_CH4 / J2-13");
  });

  it("keeps board power separate from the external servo rail", () => {
    const power = WIRING_CONNECTIONS.find((connection) => connection.id === "servo-power");
    expect(power?.kl25).toBe("No positive rail connection");
    expect(power?.esp32).toBe("No positive rail connection");
    expect(power?.warning).toContain("Never feed servo power from a dev-board pin");
  });

  it("filters the interactive table to the selected device or channel", () => {
    expect(getConnectionsForFocus("pinky").map((connection) => connection.id)).toEqual(["pwm-pinky", "common-ground"]);
    expect(getConnectionsForFocus("esp32").map((connection) => connection.id)).toEqual(["uart-tx", "uart-rx", "common-ground", "esp-usb"]);
    expect(getConnectionsForFocus("kl25z")).toHaveLength(9);
    expect(getConnectionsForFocus("all")).toHaveLength(WIRING_CONNECTIONS.length);
  });
});
