#!/usr/bin/env bash
# Compile-checks every stylesheet. globals.css imports ./themes.css, which only
# exists in a consumer app (a theme item writes it), so we stage a copy with the
# default theme in place and compile against every theme in turn.
set -euo pipefail
cd "$(dirname "$0")/.."

STAGE=".check-css"
rm -rf "$STAGE"
cp -r registry/styles "$STAGE"

for theme in registry/styles/themes/*.css; do
  cp "$theme" "$STAGE/themes.css"
  pnpm exec tailwindcss -i "$STAGE/globals.css" -o /dev/null
  echo "globals + $(basename "$theme") compile"
done

rm -rf "$STAGE"
