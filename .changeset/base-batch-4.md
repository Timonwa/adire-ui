---
"adire-ui-registry": minor
---

Chip, Tag, IconTile and Separator gain their missing options.

- Chip keeps its own state: `defaultSelected` starts it pressed and `onSelectedChange(selected)` reports each change, while `selected` still controls it. It takes a `variant` (`outline` or `soft`, `CHIP_VARIANTS`) and a `start` icon, and is now a client component.
- Tag takes a `surface` variant (`TAG_VARIANTS`), an `end` icon, `href` to make its text a link, and `disabled`. Backspace and Delete on its remove button call `onRemove`.
- IconTile takes a `surface` variant (`ICON_TILE_VARIANTS`).
- Separator takes `variant` (`solid`, `dashed` or `dotted`), `thickness` (`thin`, `medium` or `thick`), `inset` and `labelPlacement`. Its line is now a border, which forced colors mode keeps, and its word sets have constants (`SEPARATOR_ORIENTATIONS` and the rest).
