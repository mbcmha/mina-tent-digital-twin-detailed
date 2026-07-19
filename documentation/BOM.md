# Bill of materials

See `BOM.csv` for the machine-readable version. Cost is categorical only.

| # | Component | Function | Suggested specification | Qty | Alternative | Cost | Notes |
|---:|---|---|---|---:|---|---|---|
| 1 | ESP32 board | sensing/network | ESP32-WROOM dev board, USB | 1 | ESP32-S3 | medium | Confirm pinout |
| 2 | White LED | internal light | 3.0–3.3 V LED or 5 V module | 1 | short LED strip | low | Current-limit |
| 3 | Resistor | LED limit | 220 Ω, 0.25 W (verify LED) | 1 | module-integrated | low | Calculate for LED |
| 4 | Toggle switch | physical command | low-voltage SPST | 1 | pushbutton | low | Debounced |
| 5 | Feedback divider | safe GPIO sense | 10 kΩ/20 kΩ as required | 2 | optocoupler | low | Never exceed 3.3 V |
| 6 | Current sensor | future verification | low-current DC module | 0–1 | LDR/photodiode | medium | Optional |
| 7 | Wire/connectors | removable wiring | 24–26 AWG, keyed plugs | set | JST | low | Colour-code |
| 8 | USB cable/supply | SELV power | certified 5 V USB, 2 A | 1 each | power bank | medium | No mains inside model |
| 9 | Breadboard/protoboard | prototype/final circuit | small | 1 each | custom PCB | low | Secure final board |
| 10 | Fasteners/magnets | modular assembly | M2/M3; 6 mm NdFeB | set | snap fits | low | Magnets optional |
| 11 | Filament | structure/membrane | white/natural PLA or PETG | 1–2 kg | transparent PLA panel | medium | Dry before printing |
| 12 | Heat-shrink/hardware | insulation/strain relief | assorted | set | braided sleeve | low | Required at joints |
