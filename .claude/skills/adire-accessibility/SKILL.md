---
name: adire-accessibility
description: How Adire builds accessible components to WCAG 2.2 AA. Native elements first, accessible names and descriptions, keyboard patterns, focus moving in and back, Escape layering, visible focus, target size, reduced motion, contrast and forced colors, live regions, form errors, right-to-left, and how Axe, keyboard play tests and adire check verify it. Use when building or reviewing a component's markup, keyboard or focus behavior, an announcement, or a color token.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Accessible components

Adire's components are used with a screen reader, a keyboard alone, magnification, voice control and forced colors. The target is WCAG 2.2 AA, verified by tests rather than asserted. AGENTS.md, Code, has the short form (native elements, nothing by color alone); this skill is the detail. Adire ships components, not pages, so page-level rules (one `<h1>`, landmarks, skip link, `<html lang>`, page titles) belong to the app; a component never renders `<main>` or an `<h1>`.

## The element comes first

- Pick the element that says what the content is, then style it. Something that acts is a `<button type="button">`; something that goes to a URL is an `<a href>` (through `Link`); a modal is a `<dialog>`; content that opens and closes is `<details>` and `<summary>`; related controls are a `<fieldset>` with a `<legend>` (`field-group.tsx`); data rows are a `<table>` with `<th scope>`; label and value pairs are a `<dl>`; a list is a `<ul>` or `<ol>`. Never a `<div>` with `onClick`, and never a `<span>` inside a `<span>`.
- Every `<button>` states its `type`. Inside a form a bare button submits.
- Keep the browser's engine where one exists: `Checkbox`, `Radio`, `Switch`, `NativeSelect` and `Input` wrap the native input, and `forms.css` styles it without `appearance: none`, which would lose forced-colors and print behavior.
- `Accordion` is `<details>`, with `name` for the exclusive variant (`accordion.tsx`). `Dialog`, `Modal` and `Drawer` are `<dialog>` opened with `showModal()`.
- A list styled `list-none` takes `role="list"`, because Safari drops list semantics without it (`pagination.tsx`, `breadcrumbs.tsx`, `avatar-group.tsx`).
- A `role` is added only where no element covers the widget (tabs, menu, select-only combobox, slider), and then the WAI-ARIA Authoring Practices pattern is followed in full: its roles, states and keys. A role without its keyboard contract is worse than none.
- A component that renders a heading takes its level as a prop with a named type, because only the app knows its outline: `headingLevel` on `Card`, `Accordion` and `Alert` (`CardHeadingLevel = 2 | 3 | 4 | 5 | 6`), `titleAs` on `DataTable`. Size comes from classes, never from the level.

## Names and descriptions

- Every control has an accessible name, and the type enforces it. A field takes a visible `label` or an `aria-label`, never neither (`input.tsx`, `checkbox.tsx`):

  ```tsx
  | { label: ReactNode; "aria-label"?: string }
  | { label?: ReactNode; "aria-label": string }
  ```

  `IconButton` requires `label: string`. `Image` requires `alt` (empty for decoration), and keeps it as `role="img"` with `aria-label` when the source fails.

- The `<label>` wraps only the label text, so the name stays clean; the description reaches the control through `aria-describedby`, never inside the name (`checkbox.tsx`).
- `aria-describedby` is merged, never replaced: the caller's ids come first, then the description, the error and any counter that are showing. A form library may pass its own.

  ```tsx
  const describedBy =
    [consumerDescribedBy, label && description ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  ```

- Ids come from `useId()`, with derived suffixes (`${inputId}-description`, `${inputId}-error`). Point at an id only while its element renders.
- Every word a component says, visible or spoken, is a prop: `closeLabel`, `busyLabel`, `clearLabel`, or a `labels` object for many. Naming is in AGENTS.md, Naming. Defaults are plain English, short and specific.
- The visible label is part of the accessible name (2.5.3), so voice users can say what they see. A confirm button is the verb ("Delete order", not "OK"), readable on its own.
- A required marker is visual only: `<span aria-hidden="true">*</span>` beside the label, with `required` (or `aria-required`) on the control doing the announcing.
- A decorative icon, a separator glyph or a skeleton is `aria-hidden="true"`. Never put `aria-hidden` on anything focusable. Text only for assistive technology uses `sr-only` (`ExternalLink`'s new-tab note).

## Keyboard

- Everything works from the keyboard and nothing traps it, except a modal dialog. Native elements bring Enter, Space and disabled handling; a custom widget adds its pattern's keys.
- A composite is one tab stop. Either a roving `tabIndex` (`tabs.tsx`: `tabIndex={isSelected ? 0 : -1}`, arrows move and wrap, Home and End jump; `menu.tsx` moves focus onto each item), or focus stays on the trigger and `aria-activedescendant` points at the active option (`select.tsx`, the select-only combobox). Read the enabled items from the DOM so the order matches what is on screen.
- Never a positive `tabIndex`. `tabIndex={0}` only for a named scrolling region (`data-table.tsx`: `role="region"` with `aria-label`) or a tab panel (`tabs.tsx`); `-1` for focus from code only.
- Arrow keys follow the reading direction: in right-to-left, Left moves toward the end (`range-slider.tsx`).
- Tab out of a menu or a select's list closes it and moves on; it never leaves a panel open behind the reader.
- Escape closes only the innermost open layer. Non-modal overlays register with `useEscapeKey` in `overlay-shared.tsx`, one document listener that answers only the newest layer and claims the key so an enclosing `<dialog>` stays open. It ignores a press already handled or an IME composition. A `<dialog>` handles its own Escape through `cancel`; `dismissible={false}` or `busy` prevents it and sets `closedby="none"`, since Chrome closes a dialog on a second Escape with no click between even when `cancel` is prevented.
- A disabled-looking control that must stay focusable (a loading `Button`) uses `aria-disabled` and swallows activation in the handler, because `disabled` drops focus to `<body>` and silences `aria-busy` (`button.tsx`, `DISABLED` in `scales.ts`).

## Focus

- Focus moves in when an overlay opens and returns to the opener when it closes. Modals use `useModalDialog` (`modal-shared.tsx`), which records the opener before `showModal()` and refocuses it on `close`. Non-modal panels use `useReturnFocus` (`overlay-shared.tsx`).
- Initial focus is chosen on purpose. In a modal, mark the control `data-initial-focus` or pass `initialFocus`; `autoFocus` does not work for an element already mounted. `Dialog` starts on cancel, so Enter dismisses rather than confirms. `Popover` focuses the first visible control in its content. `Select` keeps focus on its field.
- Only a modal traps focus, and the platform does it (`showModal()` makes the page inert). `Popover`, `Menu`, `Select` and `Tooltip` are non-modal: they use `popover="manual"` for the top layer, close on outside press or focus (`useDismiss`), and never trap.
- Content being replaced is made `inert` while busy, with the announcement outside the inert subtree (`busy-shared.tsx`). `inert` drops focus to the page, so `useFocusHeldWhileInert` parks it on the wrapper and hands it back when the wait ends (`BusyWrap`, Modal's footer).
- Focus is always visible. The ring is `FOCUS_RING` or `FOCUS_RING_INSET` from `scales.ts` (a 2px `--border-focus` outline on `:focus-visible`), with the same default in `base.css`. Removing an outline needs a replacement on another element, and uses `outline-hidden`, which forced colors still draws (`input-select.tsx`).
- A ring drawn on a parent uses `has-[:focus-visible]` (`accordion.tsx` on the panel, `data-table.tsx` on a linked cell), and `:focus-visible` rather than `:focus-within`, so a mouse click doesn't light it.
- Controls revealed on hover also show on keyboard focus and on touch: `group-has-[:focus-visible]:opacity-100 pointer-coarse:opacity-100` (`photo-grid.tsx`).
- DOM order is the visual order. CSS reordering (`order`, `flex-col-reverse`) is allowed only where nothing reordered takes focus, such as a `<dl>` showing the value above its term.

## Size, motion and pointer

- Every target is at least 24 by 24 CSS px (2.5.8). Where the glyph is smaller, padding grows the hit area: `box-content p-1.5` on `Tag`'s close button, dot plus padding in `swatch-picker.tsx`. Remember sizes scale with `--density`.
- Motion respects reduced motion. `base.css` collapses every animation and transition to near zero under `prefers-reduced-motion: reduce`, so `animationend` still fires. Use `motion-safe:` only for decoration that nothing waits on (`overlay.tsx`, `progress-bar.tsx`); an exit that waits on `animationend` keeps its class (`toast.tsx`).
- Nothing disappears on its own while being read. Toast timers pause on hover and on focus inside the stack, and a toast with an `action` has no timer by default. A tooltip shows on focus, stays while the pointer moves onto it, and Escape dismisses it (1.4.13).
- A backdrop click is pointer-only; Escape is its keyboard equivalent. A drag has a click or key alternative (`range-slider.tsx`).

## Color and contrast

- Colors come from theme roles only (AGENTS.md, Styling and themes). Contrast is checked on the tokens, not eyeballed: `PAIRS` in `packages/cli/src/contrast.ts` lists each text and background pair at 4.5:1 and each focus or input border at 3:1, in light, dark and both high-contrast blocks, where the minimums rise to 7:1 and 4.5:1. A new readable pair goes into `PAIRS` (the `adire-theme` skill).
- Nothing is shown by color alone. A tone also has an icon or words (`Alert`), the current step has `aria-current="step"` and a mark (`Stepper`), a link in prose is underlined (`LINK_VARIANTS`), an error has text.
- Forced colors drop backgrounds, so anything that relies on one gets a system-color fallback, with a one-line comment saying why: `forced-colors:border forced-colors:border-[CanvasText]` on `Card` and `Alert`, `forced-colors:underline` on a selected tab (`tabs-shared.tsx`), `forced-colors:bg-[Highlight]` on a checked segment (`segmented-control.tsx`), a border on the `Switch` track and the `ProgressBar`.

## Announcements

- A status message is announced without moving focus (4.1.3), from a live region that exists before its text changes. Mount it always and change only its content: `busy-shared.tsx` renders `<p aria-live="polite" aria-atomic="true" className="sr-only">` with an empty string when idle.
- A component that mounts already announcing (an `Alert` with `live`, the state panels, each toast) renders its words through `LiveText` (`live-shared.tsx`), which fills them in one commit after the region mounts: a region that arrives already full is often read by no screen reader. A base component can't import it, so a labeled `Spinner` does the same with its own mount effect. Only the words are the region: a panel's actions and a toast's buttons sit outside what is announced, and no live region nests inside another (the `Toaster` stack isn't live; each toast is).
- When a focused part leaves with the component (a closed toast or alert), focus moves to a neighbor, never to the page: the next toast's close button or where focus was before the stack; the control after the alert, or before it.
- Polite by default; assertive only for what must interrupt. `Alert` maps `live` through `LIVE_ROLES` (`off`, `status`, `alert`), and `off` is right for a message present at load. Toasts are `role="status"`.
- A list's outcome after search, filter or paging is spoken through `DataTableAnnouncer` (`role="status"`), so the reader hears the count without leaving the search box.
- A field error renders below the description with `role="alert"` and its id in `aria-describedby`, and the control gets `aria-invalid`. Style errors from `aria-invalid:`, not from the `error` prop, so a form library that sets only the attribute still gets the look (`input.tsx`).
- Loading: a skeleton is `aria-hidden`, the region it fills carries `aria-busy`, and a lone `Spinner` with a label renders `role="status"`. Inside a component that already announces (a busy button), the spinner is silent.
- `Field` wires a label, description and error onto a control that cannot carry them itself, by cloning it with the id, `aria-describedby`, `aria-invalid` and `aria-required`.

## Right-to-left

Lay out with logical properties only: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`, `rounded-s`. Never `ml-`, `pl-`, `left-` or `text-left`. Placement props say `start` and `end`, translated to Floating UI's left and right in one place (`overlay-shared.tsx`), which swaps them when the anchor is right-to-left. Directional glyphs flip with `rtl:-scale-x-100` (`pagination.tsx`, `breadcrumbs.tsx`); a transform that has no logical form gets an `ltr:` and `rtl:` pair (`range-slider.tsx`).

## How it's verified

- Axe runs on every story as a test, with WCAG 2.2 AA listed in full so `target-size` runs, and a violation fails the run (`apps/storybook/.storybook/preview.tsx`). Never lower it to `"todo"` or turn a rule off to pass. A setup file that calls `setProjectAnnotations` stops the Vitest addon loading the accessibility addon, which is how Axe once ran in no test at all; the canary story in `apps/storybook/canary/` catches that before every set of passes.
- Every story runs in every pass (`apps/storybook/.storybook/passes.ts`): light, dark, increased contrast in light and dark, right-to-left, forced colors (Axe's `color-contrast` is off there, since it reads author colors), the Compact style, WebKit and Firefox. Each pass checks that its media emulation reached the browser.
- Every story file ends with a `RightToLeft` story that asserts the mirrored layout from element positions and the keys that reverse, and has a screen-reader test in `apps/storybook/tests/screen-reader/` (the `adire-stories` skill).
- Every interactive component has keyboard `play` stories below the Accessibility divider: tab to it, operate it with keys, assert focus with `toHaveFocus()` and state with roles and names. Prove the negative too (focus returns, the inner layer closes and the outer stays). Writing them is the `adire-stories` skill.
- `pnpm check:contrast` and `pnpm check:theme` run `adire check` over every theme, the same check apps run on theirs.
- Synthetic hover does not trigger CSS `:hover`, and a simulated Escape does not fire a native `cancel` (AGENTS.md, Troubleshooting).
- By hand, for a new interactive component: `scripts/screen-reader.mjs` with VoiceOver on a Mac (the Screen readers workflow runs NVDA), TalkBack on Android, the gallery's forced-colors and right-to-left screenshots, 200% zoom and a 320px-wide viewport. CONTRIBUTING.md, Check accessibility, has the commands.
