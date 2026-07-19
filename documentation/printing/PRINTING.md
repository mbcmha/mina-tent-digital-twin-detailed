# Printing guide

Generate with `python3 cad/src/generate_cad.py --scale 20 --export-all`. Supported scales are 20, 25, 30, 40 and 50. Clearance defaults: press fit 0.25 mm, sliding 0.40 mm, magnet 0.20 mm. Print a small fit coupon before committing to the complete kit.

Starting PLA profile: 0.4 mm nozzle, 0.2 mm layers, 3 walls, 4 top/bottom layers, 15–20% infill, supports only where required, brim for tall posts. PETG is useful for more resilient connectors. Do not infer exact print times without slicing with a named machine/profile.

| Parts | Qty | Orientation | Support | Difficulty | Material | Stage |
|---|---:|---|---|---|---|---|
| base-q1…q4 | 1 each | broad face down | no | easy | PLA | 1 |
| floor-surface | 1 | broad face down | no | easy | PLA | 1 |
| corner-post | 4 | horizontal for strength or vertical with brim | no | medium | PETG/PLA | 2 |
| intermediate-post | 2 | as posts | no | medium | PETG/PLA | 2 |
| perimeter-beam / roof-frame | 2 each | longest face down | no | easy | PLA | 2/4 |
| wall-panel | 4 | flat | no | easy | white PLA | 3 |
| door-frame / door-01 / door-02 | 2 / 1 / 1 | flat | no | easy | PLA | 3 |
| roof-shell-left/right | 1 each | exterior face down | possibly build-plate brim | medium | white PLA | 5 |
| electronic housings/channels | 1 each | largest face down | no | medium | PETG | 2/4 |
| alignment/magnet connectors | as needed | flat | no | medium | PETG | 1–5 |
| bed / demo wall | optional | flat | no | easy | PLA/transparent PLA | 6 |

The four base modules fit a 220 × 220 mm plate individually. Generated `layouts.json` groups parts for slicer arrangement; verify spacing and printer-specific skirts/brims. External mesh validation was unavailable, so the generator uses analytically closed boxes and the included validator checks facet structure, dimensions, thickness, scale, and plate envelope. Confirm overhangs and manifold status in the target slicer before fabrication.
