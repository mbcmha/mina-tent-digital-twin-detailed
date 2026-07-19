# Electronics, wiring and MQTT

## Scale-model wiring (safe extra-low voltage only)

| From | To | Purpose |
|---|---|---|
| USB 5 V | ESP32 USB | Controller power |
| ESP32 3V3 | switch common | Safe switch source |
| switch output | GPIO 18 | Command input; 10 kΩ pulldown if board lacks reliable pulldown |
| GPIO 23 | 220 Ω resistor → white LED anode | LED control |
| LED cathode | GND | Return |
| LED anode after resistor | GPIO 19 through 10 kΩ/20 kΩ divider if voltage can exceed 3.3 V | Physical voltage feedback |
| GPIO 2 | onboard status LED | Wi-Fi/MQTT status |
| all low-voltage grounds | common GND | Reference |

```mermaid
flowchart LR
  USB[USB 5 V] --> ESP[ESP32]
  V3[3.3 V] --> SW[Toggle switch]
  SW -->|GPIO 18| ESP
  ESP -->|GPIO 23| R[220 ohm]
  R --> LED[White LED]
  LED --> GND[GND]
  R -->|safe divider if needed| FB[GPIO 19 feedback]
```

GPIOs 18, 19, and 23 are conventional output/input-capable ESP32 pins and are not boot-strapping pins; GPIO 2 is board-dependent and used only as status. Pins are constants in firmware. Confirm the exact development-board pinout.

## Components and assembly

Use a current-limited LED/module, heat-shrink, strain relief, keyed connectors, and an accessible USB disconnect. Route wiring through the 3 mm channel. Test continuity before powering. Mount the ESP32 in its ventilated enclosure and ensure conductors cannot be pinched by the removable roof.

## Full-scale future scenario

Do not extend prototype wiring to an actual tent circuit. A full-scale system needs certified equipment, galvanic isolation/optocouplers, approved relay contacts or energy meters/current transformers, overcurrent protection, enclosure/IP assessment, qualified electricians, and applicable Saudi electrical, fire/life-safety, temporary-building, and Hajj authority requirements.

## MQTT and flashing

Copy `secrets.example.h` to `secrets.h`, set local broker/Wi-Fi details, then run `pio run -t upload -t monitor`. Anonymous Mosquitto is intended only for an isolated demonstration LAN. Enable authentication and TLS outside it. The ESP32 uses retained state, QoS 1 where applicable, reconnect timing, LWT, sequence numbers, debouncing, heartbeat, non-blocking timing, and a low-output fallback during startup.

Troubleshooting: verify common ground; verify GPIO 23 at the LED; verify GPIO 19 never exceeds 3.3 V; inspect serial logs; run `mosquitto_sub -v -t 'mina-twin/#'`; check Wi-Fi RSSI; confirm broker host is reachable from the ESP32; and verify sequence/timestamps.
