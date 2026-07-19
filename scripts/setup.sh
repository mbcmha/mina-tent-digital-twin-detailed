#!/usr/bin/env sh
set -eu
CI=true pnpm install
python3 cad/src/generate_cad.py --scale 20 --export-all
python3 cad/validation/validate_print_files.py
