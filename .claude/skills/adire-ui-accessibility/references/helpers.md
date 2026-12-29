# Accessibility helpers and examples

Lookup tables for the `adire-ui-accessibility` skill. Paths are relative to `packages/registry/src/`.

## Elements by content

Choose the element from this table before you reach for a `role`:

| Content                           | Element                                                      | Example in Adire UI                       |
| --------------------------------- | ------------------------------------------------------------ | ----------------------------------------- |
| An action                         | `<button type="button">`                                     | `base/button.tsx`                         |
| A link to a URL                   | `<a href>`, rendered through `Link`                          | `base/link.tsx`, `base/external-link.tsx` |
| A modal                           | `<dialog>` opened with `showModal()`                         | `components/dialog.tsx`, `modal.tsx`      |
| Content that opens and closes     | `<details>` with `<summary>`                                 | `components/accordion.tsx`                |
| Controls that answer one question | `<fieldset>` with `<legend>`                                 | `components/field-group.tsx`              |
| Rows of data                      | `<table>` with `<th scope>`                                  | `components/data-table.tsx`               |
| Label and value pairs             | `<dl>`                                                       | Any component that shows details as pairs |
| A list                            | `<ul>` or `<ol>`, with `role="list"` when styled `list-none` | `base/list.tsx`                           |
| A floating panel                  | An element with `popover="manual"`                           | `components/popover.tsx`, `menu.tsx`      |

## Shared hooks and constants

Use these instead of writing the behavior again:

| Name                     | File                               | What it does                                                                                   |
| ------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `FOCUS_RING`             | `lib/scales.ts`                    | 2px `--border-focus` outline on `:focus-visible`, offset outward                               |
| `FOCUS_RING_INSET`       | `lib/scales.ts`                    | The same outline drawn inside the edge, for controls flush with their container                |
| `TARGET_FLOOR`           | `lib/scales.ts`                    | Grows the hit area to 24 by 24 CSS pixels with an invisible `::before`                         |
| `DISABLED`               | `lib/scales.ts`                    | Dims `disabled` and `aria-disabled`; only `disabled` drops pointer events                      |
| `LIVE_ROLES`             | `lib/scales.ts`                    | Maps `off`, `polite` and `assertive` to no role, `status` and `alert`                          |
| `LINK_VARIANTS`          | `lib/scales.ts`                    | Link styles; `primary` and `secondary` are underlined                                          |
| `keepFocusNearby`        | `lib/refs.ts`                      | Moves focus to a neighbor when a focused element is removed                                    |
| `useModalDialog`         | `components/modal-shared.tsx`      | Opens a `<dialog>` with `showModal()`, sets initial focus and returns focus to the opener      |
| `useEscapeKey`           | `components/overlay-shared.tsx`    | Closes only the newest non-modal layer on Escape and claims the key                            |
| `useDismiss`             | `components/overlay-shared.tsx`    | Closes a non-modal panel on a click or focus outside it, and on Escape                         |
| `useReturnFocus`         | `components/overlay-shared.tsx`    | Returns focus to a non-modal panel's opener when focus was lost on close                       |
| `useFocusHeldWhileInert` | `components/busy-shared.tsx`       | Holds focus on a wrapper while its content is `inert`, then restores it                        |
| `BusyWrap`               | `components/busy-shared.tsx`       | Makes content `inert` while it's replaced and announces the wait from a live region outside it |
| `LiveText`               | `components/live-shared.tsx`       | Renders a live region's text one render after the region mounts                                |
| `DataTableAnnouncer`     | `components/data-table-shared.tsx` | Announces a list's result through `role="status"`                                              |

## Forced colors fallbacks

Forced colors mode replaces author colors with system colors and drops backgrounds. These components show the patterns to copy:

| Problem                                  | Fallback                                                                              | Example                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| A surface defined only by its background | `forced-colors:border forced-colors:border-[CanvasText]`                              | `components/card.tsx`, `alert.tsx`                                    |
| A drawn track or bar                     | `forced-colors:border forced-colors:border-[ButtonBorder]`                            | `base/switch.tsx`, `base/progress-bar.tsx`                            |
| A fill that shows a value                | `forced-colors:bg-[Highlight]`                                                        | `base/progress-bar.tsx`, `components/usage-meter.tsx`                 |
| A selected item shown by its tone        | `bg-[Highlight] text-[HighlightText] forced-color-adjust-none` under `forced-colors:` | `components/segmented-control.tsx`, `pagination.tsx`, `base/chip.tsx` |
| A selected tab shown by its tone         | `forced-colors:underline`                                                             | `components/tabs-shared.tsx`                                          |
| A dot or line drawn as a background      | `forced-colors:bg-[CanvasText]`                                                       | `base/badge.tsx`, `base/separator.tsx`                                |
| Text filled with a background image      | `forced-colors:bg-none forced-colors:text-[CanvasText]`                               | `base/gradient.tsx`                                                   |
| A hidden outline that must still show    | `outline-hidden`, not `outline-none`                                                  | `components/input-select.tsx`                                         |
