---
"adire-ui-registry": minor
---

Tooltip, Popover and Menu get their full pass.

- Tooltip shows no tip on touch, and adds `open`, `defaultOpen`, `onOpenChange`, `disabled`, `closeDelay`, `arrow` and `offset`. Once one tip has shown, the next opens at once if it's moments later.
- Popover's `open` and `onOpenChange` are optional, with `defaultOpen`, and it adds `openOnHover` (with `delay` and `closeDelay`), `offset`, `matchAnchorWidth`, `arrow` and `initialFocus`. The panel takes a `div`'s attributes and a `ref`, and closes through CloseButton.
- Menu's `open` and `onOpenChange` are optional, with `defaultOpen`. Items can be `checkbox` or `radio` with `checked`, take a `description` and `closeOnSelect`, and shortcuts draw as keys. The menu adds `onSelect` and `closeOnSelect`, typing the same letter cycles through matches past disabled items, and a disabled link drops its address. `MENU_ITEM_TONES` and `MENU_ITEM_TYPES` name its word sets.
- Popover and Menu warn in development when `trigger` isn't an element. `ANCHOR_ARROW_CLASSES` in `anchor.ts` places an arrow for any side.
