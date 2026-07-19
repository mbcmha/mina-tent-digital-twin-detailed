#!/usr/bin/env sh
set -eu
REPOSITORY_NAME="${1:-mina-tent-digital-twin}"
if ! command -v git >/dev/null 2>&1; then echo "Git is required."; exit 1; fi
if ! command -v gh >/dev/null 2>&1; then echo "GitHub CLI is required: https://cli.github.com"; exit 1; fi
if ! gh auth status >/dev/null 2>&1; then echo "Sign in first with: gh auth login"; exit 1; fi
if [ ! -d .git ]; then git init; git branch -M main; fi
git add .
git commit -m "Launch Mina Tent Digital Twin" || true
if ! git remote get-url origin >/dev/null 2>&1; then gh repo create "$REPOSITORY_NAME" --public --source=. --remote=origin --push; else git push -u origin main; fi
echo "Published. In GitHub, open Settings > Pages and select GitHub Actions."
