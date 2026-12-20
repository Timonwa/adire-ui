#!/usr/bin/env bash
# Compile-checks every stylesheet: adire.css after Tailwind, as an app imports it (with the default
# theme selected in themes.css), then every theme file standalone.
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm exec tailwindcss -i .storybook/app.css -o /dev/null
echo "adire.css compiles after Tailwind"

for theme in registry/styles/themes/*.css; do
  pnpm exec tailwindcss -i "$theme" -o /dev/null
  echo "$(basename "$theme") compiles"
done
