# Decision log

## 2026-11-26 — Active V2N + V4 R1 web assembly

Use `web/public/models/tuki-v2n-v4-r1.glb` for Home and Studio through the shared `TukiDigitalTwin`; Technology uses a still from the same asset. Keep the 14 V2N joints, five `CLOSE_*` clips, normalized `HandPose`, and manual pose rig. The owner reports team-created AI-assisted V2N parametric CAD and directs release of the current web assets. That statement is separate from technical inspection and is not third-party authorization or a legal certification. The GLB is visual only; physical fit, tendon behavior and complete actuation remain unvalidated.

The 2026-11-19 V6 model decision below is historical and superseded for the active website model.

## 2026-11-19 — App Router with client-isolated 3D

Use Next.js App Router, React, and R3F. Public product narrative remains server-renderable while the Studio loads WebGL as a client experience.

## 2026-11-19 — One shared V6 CAD model

Use `web/public/models/tuki.glb` for Home, Studio, and technical visualization. It preserves the five articulated Shapekit finger clips and includes the V6 horizontal drawer visualization. Do not reintroduce a procedural hand or page-specific model. The enclosure fit is unvalidated; selecting this visual asset does not establish a physical assembly.

## 2026-11-19 — Normalized simulation interface

Represent each digit as a normalized 0–1 flexion value. Physical mapping is unknown, so do not expose or imply calibrated servo angles. Keep the simulation adapter separate and reserve typed boundaries for any future device integration.

## 2026-11-19 — Browser-local sequence persistence

No backend is needed for the first phase. Versioned local storage provides browser-local authoring while remaining replaceable later.

## Monorepo and camera-led interaction

Deploy the independent Next.js project from `web/`. Reserve `firmware/nxp/` for future hand-controller code. Camera tracking is an optional browser simulation input implemented in Studio; it estimates finger flexion from MediaPipe landmarks and shares the existing normalized pose path. Keep manual simulation independent. Semantic camera gesture recognition, calibrated motion, and physical device control remain out of scope.

## Single-owner pose and MOCK packet boundary (2026-11-26)

Studio inputs submit through `HandMotionController`, which arbitrates one normalized pose with a fixed priority: manual > gesture/voice > game > sequence > camera. Explicitly selecting a mode can reactivate its source. Accepted values are recorded by an in-memory `TUKI-MOCK` v1 adapter for transport diagnostics; packet delay/loss/error/disconnect simulation does not open a socket, serial port, or hardware path. Keep this DTO separate from the future ESP32 wire protocol until physical calibration and integration are explicitly designed.
