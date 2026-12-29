---
"adire-ui-registry": minor
---

Shared ladders live in `scales` and are named for what they hold. `INTERACTIVE_VARIANTS` and its `InteractiveVariant` type move into `scales`, and Button still exports `INTERACTIVE_VARIANTS`. Card's elevation ladder moves in as `ELEVATION_STEPS`, `Elevation` and `ELEVATION_CLASSES`, and Card still exports `ELEVATION_STEPS`. `SWATCH_TOKENS` is now `SWATCH_COLORS`, `SwatchToken` is `SwatchColor`, and each entry in `SWATCHES` holds its CSS value as `color` in place of `token`. The `Live` type is now `LiveLevel`, matching `LIVE_LEVELS`.
