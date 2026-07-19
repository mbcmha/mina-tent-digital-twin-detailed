#!/usr/bin/env sh
set -eu
python3 cad/src/generate_cad.py --scale "${1:-20}" --export-all
python3 cad/validation/validate_print_files.py
