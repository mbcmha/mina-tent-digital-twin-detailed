# Mina Tent Digital Twin

An end-to-end academic demonstrator linking a safe, low-voltage 1:20 physical model of an 8 × 8 × 3 m Mina accommodation tent to a real-time browser Digital Twin. An ESP32 reads both the switch command and physical LED feedback, publishes retained MQTT state, and the backend validates, records, and streams it to the 3D interface.

## Quick start

Prerequisites: Node.js 20+, pnpm 9+, Python 3.10+. Docker is optional.

```bash
cp .env.example .env
./scripts/setup.sh
docker compose up mqtt -d
pnpm dev
```

Open `http://localhost:5173`. Without hardware, click the simulation buttons or run `pnpm simulate`. Entire stack: `docker compose up --build`.

The website also works as a self-contained GitHub Pages demonstration when the backend is unavailable. It packages the generated GLB, OBJ, geometry metadata, and all 25 STL files as downloadable outputs. See [GitHub deployment](documentation/GITHUB_DEPLOYMENT.md), or publish with `./scripts/publish-github.sh mina-tent-digital-twin`.

## Exact commands

| Purpose | Command |
|---|---|
| Install and generate | `./scripts/setup.sh` |
| Generate CAD at 1:20 | `python3 cad/src/generate_cad.py --scale 20 --export-all` |
| Generate another scale | `python3 cad/src/generate_cad.py --scale 25 --export-all` |
| Validate meshes | `python3 cad/validation/validate_print_files.py` |
| Start MQTT only | `docker compose up mqtt -d` |
| Start web + server locally | `pnpm dev` |
| Start entire Docker stack | `docker compose up --build` |
| Hardware-free simulator | `pnpm simulate` |
| All verification | `./scripts/run-tests.sh` |
| Flash ESP32 | `cd firmware/platformio && pio run -t upload` |

## Architecture

```mermaid
flowchart LR
  S[Physical switch] --> E[ESP32]
  L[Miniature LED] --> F[Digital feedback GPIO]
  F --> E
  E -->|JSON / MQTT| M[Eclipse Mosquitto]
  M --> B[Node.js backend]
  B --> V[Validation and state engine]
  V --> H[Event history]
  V -->|Socket.IO| W[React Three Fiber Twin]
```

Coordinates are right-handed: +X east, +Y north in CAD, +Z up. The web maps this to Three.js +Y up. Geometry configuration is centralised in `cad/configuration/tent_config.json`; the TypeScript twin configuration mirrors it for runtime use.

## Safety

This prototype is strictly safety extra-low voltage: USB 5 V and ESP32 3.3 V logic. Never connect the ESP32 or breadboard directly to mains. Any future full-scale integration requires certified galvanic isolation, approved sensors/relays, Saudi-compliant equipment, and a qualified electrician. See `documentation/electronics/ELECTRICAL.md`.

## Deliverables and limitations

The generator produces 25 watertight STL kit parts, assembled/exploded OBJ models, a binary GLB, layouts, metadata, and validation reports. This environment lacked CadQuery/OpenCascade and a 3MF writer, so native STEP and 3MF are not fabricated; explicit README files in those export folders explain how to regenerate them once those tools are installed. Docker and PlatformIO also require external installations and physical hardware for final validation. No claim is made that mains/full-scale electrical work has been validated.

## Documentation map

- [System architecture](documentation/architecture/SYSTEM.md)
- [Electronics and MQTT](documentation/electronics/ELECTRICAL.md)
- [Printing guide](documentation/printing/PRINTING.md)
- [Assembly guide](documentation/assembly/ASSEMBLY.md)
- [Demonstration, testing and troubleshooting](documentation/demonstration/OPERATIONS.md)
- [Bill of materials](documentation/BOM.md) and [CSV](documentation/BOM.csv)
- [Final verification report](documentation/FINAL_VERIFICATION.md)

Academic use: this is an educational abstraction, not a proprietary tent design, production life-safety system, certified BIM model, or substitute for crowd/event safety engineering approval.
