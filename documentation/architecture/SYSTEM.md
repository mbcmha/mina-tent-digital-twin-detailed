# System architecture and contracts

## Assumptions

- Metric full-scale geometry is 8,000 × 8,000 × 3,000 mm. Default 1:20 model is 400 × 400 × 150 mm and splits into four 200 × 200 mm base quadrants.
- Both 1,000 × 2,100 mm doors are positioned side-by-side on the south wall at ±1.4 m from centre.
- Four ceiling lights are distributed in a 2 × 2 grid. `light-01` mirrors physical feedback; `light-02` through `light-04` are independently controllable digital fixtures prepared for future physical channels.
- A direct, isolated low-voltage digital feedback wire on GPIO 19 confirms LED voltage. Command and detection remain separate.
- In-memory history is authoritative for this demonstrator; a repository boundary permits later SQLite/time-series storage.

```mermaid
sequenceDiagram
  participant SW as Switch
  participant MCU as ESP32
  participant MQ as Mosquitto
  participant API as Twin backend
  participant UI as Browser Twin
  SW->>MCU: Debounced command (GPIO 18)
  MCU->>MCU: Drive LED (GPIO 23)
  MCU->>MCU: Read feedback (GPIO 19)
  MCU->>MQ: retained state + sequence
  MQ->>API: MQTT state
  API->>API: Zod validation / ordering / mismatch
  API-->>UI: Socket.IO twin:update
  UI->>UI: physical state controls emissive fixture
```

```mermaid
stateDiagram-v2
  [*] --> Unknown
  Unknown --> On: valid ON + heartbeat
  Unknown --> Off: valid OFF + heartbeat
  On --> Off: newer detected OFF
  Off --> On: newer detected ON
  On --> Unknown: stale/timeout
  Off --> Unknown: stale/timeout
  Unknown --> Error: sensor failure
  Error --> On: valid recovery
  Error --> Off: valid recovery
```

MQTT topics use `mina-twin/tent-01/...`; all payloads are schema-validated. Duplicate/out-of-order sequences are recorded and rejected. Heartbeats older than 30 s disconnect the device; states older than 15 s become UNKNOWN. A stale value is retained only as `lastValidDetectedState`, never displayed as current.

Modules are transport (`mqtt`, REST, Socket.IO), domain (`TwinStore`), schema (`shared-types`), configuration (`twin-config`), and presentation (`web`). Future door, environment, occupancy, smoke, HVAC, energy, cluster/GIS, evacuation, BIM, AR and WebXR devices can use the same discriminated device/event pattern.

```mermaid
flowchart TD
  C[Central tent configuration] --> CAD[Python parametric CAD]
  C --> META[Geometry metadata]
  C --> TS[Runtime twin config]
  CAD --> STL[Printable STL]
  CAD --> OBJ[Assembly / exploded OBJ]
  CAD --> GLB[Web GLB]
  STL --> VAL[Mesh and bed validator]
```
