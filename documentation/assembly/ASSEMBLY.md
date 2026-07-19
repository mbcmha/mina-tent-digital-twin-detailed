# Physical assembly

```mermaid
flowchart TD
  B[Join four numbered base quadrants] --> C[Install cable channels and electronics enclosures]
  C --> P[Press-fit corner and intermediate posts]
  P --> W[Fit beams, wall panels and two door frames]
  W --> E[Wire switch, LED and digital feedback]
  E --> T[Test at USB low voltage]
  T --> R[Fit roof frame and removable roof halves]
  R --> D[Run physical-to-digital demonstration]
```

1. Dry-fit the four 200 mm base quadrants using alignment pins; adjust printed clearance coupons if needed.
2. Install cable channels, power/switch/sensor housings, and ESP32 enclosure before walls.
3. Add posts and perimeter beams. Do not glue serviceable joints.
4. Fit both door frames side-by-side on the south wall, then install the removable doors. Add the optional open/transparent demonstration wall.
5. Mount the LED housing centrally below the roof; route its low-voltage conductors without pinch points.
6. Wire and bench-test the circuit per the electronics guide. Disconnect USB before each change.
7. Add roof frame and use press-fit tabs or 6 mm neodymium magnets in printed pockets. Check magnet polarity and keep magnets away from children.
8. Label parts, connectors, `door-01`, `door-02`, `light-01` through `light-04`, `sensor-01`, and `esp32-01`.

Prototype checklist: roof removes without pulling wires; doors clear frames; no sharp conductors; feedback matches actual LED; switch OFF/ON publishes once after debounce; disconnect becomes UNKNOWN; reconnection restores current physical state; all four corners remain flat; enclosures remain accessible; transport uses separated padded modules.
