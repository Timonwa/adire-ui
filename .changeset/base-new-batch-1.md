---
"adire-ui-registry": minor
"adire-ui": patch
---

New base components: Kbd, Code, Mark and VisuallyHidden.

- Kbd draws a key as a keycap, and `label` names a symbol such as ⌘ for screen readers. A `<kbd>` that holds other `<kbd>` elements, a key combination, is no longer drawn as a keycap itself.
- Code shows a short piece of code in a line of text, in a tinted box or, with `variant="plain"`, in the monospace font alone. Long code wraps.
- Mark highlights relevant text in the `primary`, `secondary` or `neutral` tint, and in the system's highlight colors in forced colors mode.
- VisuallyHidden hides content from sight but keeps it for screen readers, and `focusable` shows it while something inside has focus.
- `adire-ui check contrast` also checks a key's text on its keycap (`--heading` on `--surface-raised`).
