---
"adire-ui-registry": minor
---

Button, IconButton, Badge and Link gain the options apps ask for most.

- Button: `loadingText` replaces the label while loading, `loadingPlacement="center"` puts the spinner in the middle and keeps the button's width and name, and `spinner` takes your own. `justify` places a full-width button's content, `compact` makes it shorter at the same text size, and `focusableWhenDisabled` keeps a disabled button in the Tab order with `aria-disabled`, so a tooltip can say why.
- Button and IconButton take a `surface` variant: a tint with a border in the tone's color. `INTERACTIVE_VARIANTS` now holds it.
- IconButton takes the tone of a container that sets `ButtonToneContext`, such as Alert, as Button does, and `edge` lines its icon up with the text beside it.
- Badge takes `surface` and `plain` variants (`BADGE_VARIANTS`), `circle` for a short count, `start` and `end` icons, and `href` to link to a page. `LABEL_SURFACE_TONE_CLASSES` in `scales` holds the surface look for labels.
- Link takes `underline` (`always`, `hover` or `none`) and `disabled`, which renders a `<span>` with the link role and `aria-disabled`. A `primary` or `secondary` link with `aria-current="page"` takes the heading color and a heavier weight.
