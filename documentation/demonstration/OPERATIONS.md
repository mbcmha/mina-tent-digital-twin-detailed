# Operation, simulation, testing and troubleshooting

For exhibitions, start Mosquitto, server and web; open the browser full screen; choose full-scale or physical mode; and use ON/OFF/error/disconnect controls if hardware is absent. Orbit the model, click components, hide the roof, enable membrane transparency, and show dimensions. The state engine handles invalid, duplicate and out-of-order messages without crashing.

Simulation scenarios are available through REST: valid ON/OFF via `/api/simulation/light-01/state`, sensor error via `/api/simulation/error`, disconnect via `/api/simulation/disconnect`, and low RSSI/reconnect via `/api/simulation/heartbeat`. Delays, stale timestamps, mismatches, rapid changes, repeated sequences and invalid payloads can be posted to the same state endpoint. Real and simulated state share validation/domain logic.

Run `./scripts/run-tests.sh` for strict type checks, unit/API/CAD tests, production builds, CAD generation and mesh validation. Hardware-only checks still required: debounce with the chosen switch, feedback threshold with a multimeter, LED thermal/current measurement, Wi-Fi recovery, broker loss/recovery, enclosure fit, connector tolerances, and print/slicer manifold verification.

If the UI is offline, check ports 5173/3001 and browser console. If MQTT is degraded, check port 1883 and broker logs. If state stays UNKNOWN, publish a valid heartbeat and a newer sequence. If light command and detection mismatch, inspect LED/resistor/feedback wiring. If a print does not fit, measure calibration, print a tolerance coupon, update the central clearances, regenerate, and revalidate.

Known limitations: runtime storage is in-memory; timestamps in this firmware demonstrator use a placeholder epoch until NTP is added; TLS/auth are not enabled in the isolated-LAN broker configuration; native STEP/3MF exports require missing optional CAD libraries; no physical printer, ESP32, circuit, or real tent was available for validation; camera preset buttons, automatic idle rotation, and SQLite are extension points rather than completed v1 features.
