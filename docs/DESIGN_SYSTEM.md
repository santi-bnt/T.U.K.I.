# Design system

## Visual language

- Dark graphite surfaces, warm paper text, muted secondary copy and restrained amber accent.
- System sans-serif for interface and display; monospace eyebrow/status labels; readable body copy.
- Thin quiet borders, compact controls and generous spacing for product-story sections.
- Amber indicates selection or active simulation, never a physical hardware connection.

## Components and accessibility

Use shared navigation, buttons, eyebrow labels, panels, status pills and form-control conventions. Interactive elements need labels, keyboard operation and visible focus. Respect `prefers-reduced-motion`; content must remain visible if animation is disabled. Provide non-WebGL fallback text and avoid hover-only interactions.

## Page structure

Home and Technology use an editorial two-column layout on desktop and collapse to one column on narrow screens. The Home product image is an optimized still from the authoritative V2N + V4 R1 GLB; Technology contains the implementation timeline, Development Status section and credits. Home copy describes Camera Tracking as an optional finger-flexion input to the browser simulation, not semantic gesture recognition or physical actuation.

Studio stacks the shared 3D viewer and tools vertically on mobile. Exterior, Interior and Exploded are display modes only. Keep the five finger controls reachable and label normalized values as simulation inputs. Camera controls remain opt-in; show privacy, permission and no-hardware state close to the controls. Camera diagnostics may be dense, so group them in disclosure panels and preserve a clear no-camera fallback.

The current app uses the supplied visual assembly; do not replace it with procedural artwork or use the CAD still to imply manufacturing fit. Renders and visual state do not certify hinge clearance, physical geometry or hardware operation.
