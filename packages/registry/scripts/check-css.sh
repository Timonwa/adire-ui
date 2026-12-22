#!/usr/bin/env bash
# Compile-checks every stylesheet: index.css after Tailwind, as an app imports it (with the default
# theme selected in index.css), then every theme file standalone.
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm exec tailwindcss -i app.css -o /dev/null
echo "index.css compiles after Tailwind"

for theme in src/css/themes/*.css; do
  pnpm exec tailwindcss -i "$theme" -o /dev/null
  echo "$(basename "$theme") compiles"
done
