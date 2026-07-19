$ErrorActionPreference = "Stop"
pnpm typecheck
pnpm test
pnpm build
python cad/src/generate_cad.py --scale 20 --export-all
python cad/validation/validate_print_files.py
