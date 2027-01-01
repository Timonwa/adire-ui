# Accessibility helpers and examples

Lookup tables for the `adire-ui-accessibility` skill. Paths are relative to `packages/registry/src/`.

## Elements by content

Choose the element from this table before you reach for a `role`:

| Content                           | Element                                                      | Example in Adire UI                        |
| --------------------------------- | ------------------------------------------------------------ | ------------------------------------------ |
| An action                         | `<button type="button">`                                     | `base/button.tsx`                          |
| A link to a URL                   | `<a href>`, rendered through `Link`                          | `base/link.tsx`                            |
| A modal                           | `<dialog>` opened with `showModal()`                         | `composites/alert-dialog.tsx`, `modal.tsx` |
| Content that opens and closes     | `<details>` with `<summary>`                                 | `composites/accordion.tsx`                 |
| Controls that answer one question | `<fieldset>` with `<legend>`                                 | `composites/fieldset.tsx`                  |
| Rows of data                      | `<table>` with `<th scope>`                                  | `composites/data-table.tsx`                |
| Label and value pairs             | `<dl>`                                                       | Any component that shows details as pairs  |
| A list                            | `<ul>` or `<ol>`, with `role="list"` when styled `list-none` | `base/list.tsx`                            |
| A floating panel                  | An element with `popover="manual"`                           | `composites/popover.tsx`, `menu.tsx`       |

## Shared hooks and constants

Use these instead of writing the behavior again:

| Name                     | File                               | What it does                                                                                   |
| ------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `FOCUS_RING`             | `lib/scales.ts`                    | 2px `--border-focus` outline on `:focus-visible`, offset outward                               |
| `FOCUS_RING_INSET`       | `lib/scales.ts`                    | The same outline drawn inside the edge, for controls flush with their container                |
| `FOCUS_RING_PEER`        | `lib/scales.ts`                    | The same outline on the visible part beside a hidden native input marked `peer`                |
| `TARGET_FLOOR`           | `lib/scales.ts`                    | Grows the hit area to 24 by 24 CSS pixels with an invisible `::before`                         |
| `DISABLED`               | `lib/scales.ts`                    | Dims `disabled` and `aria-disabled`; only `disabled` drops pointer events                      |
| `LIVE_ROLES`             | `lib/scales.ts`                    | Maps `off`, `polite`, and `assertive` to no role, `status`, and `alert`                        |
| `LINK_VARIANT_CLASSES`   | `lib/scales.ts`                    | Link styles; `underline` is for a link in running text                                         |
| `keepFocusNearby`        | `lib/focus.ts`                     | Moves focus to a neighbor when a focused element is removed                                    |
| `joinIds`                | `lib/dom.ts`                       | Joins `aria-describedby` ids, leaving the attribute off when none is left                      |
| `isFocusable`            | `lib/dom.ts`                       | Whether an element can take keyboard focus now: enabled, shown, and not inert                  |
| `isRightToLeft`          | `lib/dom.ts`                       | Whether an element lays out right to left, for placement                                       |
| `getArrowKeyIndex`       | `lib/dom.ts`                       | The item an arrow, Home, or End key moves to, in either reading direction                      |
| `useModalDialog`         | `composites/modal-dialog.tsx`      | Opens a `<dialog>` with `showModal()`, sets initial focus, and returns focus to the opener     |
| `useEscapeKey`           | `lib/dismiss.ts`                   | Closes only the newest non-modal layer on Escape and claims the key                            |
| `useDismiss`             | `lib/dismiss.ts`                   | Closes a non-modal panel on a click or focus outside it, and on Escape                         |
| `useReturnFocus`         | `lib/focus.ts`                     | Returns focus to a non-modal panel's opener when focus was lost on close                       |
| `useFocusHeldWhileInert` | `lib/focus.ts`                     | Holds focus on a wrapper while its content is `inert`, then restores it                        |
| `BusyWrap`               | `composites/busy-shared.tsx`       | Makes content `inert` while it's replaced and announces the wait from a live region outside it |
| `LiveText`               | `composites/live-shared.tsx`       | Renders a live region's text one render after the region mounts                                |
| `DataTableAnnouncer`     | `composites/data-table-shared.tsx` | Announces a list's result through `role="status"`                                              |

## Forced colors fallbacks

Forced colors mode replaces author colors with system colors and drops backgrounds. The constants are in `lib/scales.ts`. These components show each pattern:

| Problem                                  | Fallback                                                                                   | Example                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| A surface defined only by its background | `FORCED_COLORS_EDGE`                                                                       | `base/blockquote.tsx`                             |
| A drawn track or control                 | `FORCED_COLORS_CONTROL_EDGE`                                                               | `base/switch.tsx`, `composites/accordion.tsx`     |
| A fill that shows a value                | `FORCED_COLORS_FILL`                                                                       | `composites/range-slider.tsx`                     |
| A selected item shown by its tone        | `FORCED_COLORS_SELECTED` with `forced-color-adjust-none`                                   | `base/indicator.tsx`, `composites/pagination.tsx` |
| A selected tab shown by its tone         | `forced-colors:underline`                                                                  | `composites/tabs-shared.tsx`                      |
| A dot drawn as a background              | `forced-colors:bg-[CanvasText]`                                                            | `base/badge.tsx`                                  |
| A line                                   | A border, which forced colors keeps, not a background                                      | `base/separator.tsx`                              |
| Text filled with a background image      | the `text-gradient` utility: `background-image: none` and `CanvasText` under forced colors | `css/utilities.css`                               |
| A hidden outline that must still show    | `outline-hidden`, not `outline-none`                                                       | `composites/input-group.tsx`                      |
