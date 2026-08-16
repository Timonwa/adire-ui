#!/usr/bin/env bash
# Compile-checks every stylesheet: the full globals bundle (with the default
# theme selected in themes.css), then every theme file standalone.
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm exec tailwindcss -i registry/styles/globals.css -o /dev/null
echo "globals.css compiles"

for theme in registry/styles/themes/*.css; do
  pnpm exec tailwindcss -i "$theme" -o /dev/null
  echo "$(basename "$theme") compiles"
done
