---
name: adire-ui-accessibility
description: "How Adire UI's components meet WCAG 2.2 AA: elements, accessible names, keyboard, focus, target size, motion, contrast, forced colors, announcements and right-to-left, and the automatic and manual checks. Use when building or reviewing a component's markup, keyboard or focus behavior, an announcement, a color token or a right-to-left layout."
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Build accessible components

Use this skill when you build or review a component's markup, keyboard and focus behavior, announcements, colors or right-to-left layout. The rules apply to every file in `packages/registry/src/base/` and `packages/registry/src/composites/`.

- **Target WCAG 2.2 AA exactly.** Meet each AA criterion as written and add nothing stricter. The one exception is the increase-contrast mode, covered in Use color and contrast.
- **Build for every way people use the page:** screen readers, the keyboard alone, screen magnifiers, voice control and Windows forced colors mode.
- **Never render page structure.** A component is one part of a page, so it adds no `<main>`, `<h1>`, landmark or skip link. The page title and `<html lang>` also belong to the app.

The shared hooks and constants these rules name, with their files, are listed in [references/helpers.md](references/helpers.md).

## Choose the element

- **Pick the HTML element for what the content is, then style it.** An action is a `<button type="button">` and a link is an `<a href>` through `Link`. The full list is in [references/helpers.md](references/helpers.md).
- **Never put `onClick` on a `<div>` or `<span>`.** It has no role, no focus and no keyboard activation.
- **Give every `<button>` a `type`.** A button without one submits the form it sits in.
- **Wrap the native control in a form component.** `Checkbox`, `Radio`, `Switch`, `NativeSelect` and `Input` render the real `<input>` or `<select>`. `forms.css` styles them without `appearance: none`, which would lose forced colors and print behavior.
- **Use the platform's widget when one exists.** `AlertDialog`, `Modal` and `Drawer` are a `<dialog>` opened with `showModal()`. `Accordion` is `<details>` and `<summary>`, with `name` for one panel open at a time. Popovers, menus, the select list and tooltips use the Popover API (`popover="manual"`).
- **Add `role="list"` to a `<ul>` or `<ol>` styled `list-none`.** Safari drops list semantics from an unstyled list outside a `<nav>` (`list.tsx`, `avatar-group.tsx`).
- **Add an ARIA `role` only when no element fits**, such as tabs, a menu or a select-only combobox. Then follow its WAI-ARIA Authoring Practices pattern in full: every role, state, property and key. A role without its keyboard support is worse than no role.
- **Let the app choose heading levels.** A component that renders a heading takes the level as a prop with a named type, because only the app knows the page outline. Examples are `headingLevel` on `Card`, `Accordion`, `Alert` and `DataTable` (`CardHeadingLevel = 2 | 3 | 4 | 5 | 6`). Size the heading with classes, never by its level.

## Name every control

- **Make the type require a name.** A field takes a visible `label` or an `aria-label`, and TypeScript rejects a field with neither (`input.tsx`, `checkbox.tsx`):

  ```tsx
  | { label: ReactNode; "aria-label"?: string }
  | { label?: ReactNode; "aria-label": string }
  ```

  `IconButton` requires `label`. `Image` requires `alt`, empty for a decorative image, and keeps the name as `role="img"` with `aria-label` when the image fails to load.

- **Keep the accessible name to the label text.** The `<label>` holds only the label. A description, error or count reaches the control through `aria-describedby`.
- **Add to `aria-describedby`, never replace it.** Put the caller's ids first, then the ids of the parts that are rendered, through `joinIds` (`lib/dom.ts`), which leaves the attribute off when no id is left, so a form library can pass its own (`input.tsx`):

  ```tsx
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  );
  ```

- **Make ids with `useId()`** and derive the rest from it, such as `${inputId}-description` and `${inputId}-error`. Reference an id only while its element is rendered.
- **Put the visible label inside the accessible name** (2.5.3), so a voice control user can say what they see. A confirm button names its action, such as "Delete order", not "OK".
- **Take every visible or spoken word from a prop**, such as `closeLabel` or a `labels` object, so an app can translate it. Defaults are short, plain English.
- **Mark a required field with a hidden asterisk.** Render `<span aria-hidden="true">*</span>` beside the label, and let `required` or `aria-required` on the control do the announcing.
- **Hide decoration from screen readers.** A decorative icon, a separator character or a skeleton gets `aria-hidden="true"`. Never put `aria-hidden` on a focusable element. Text for screen readers only uses `sr-only`, like an external `Link`'s new-tab note.

## Make it work from the keyboard

- **Make everything work from the keyboard.** Native elements bring Enter, Space and disabled behavior. A custom widget adds the keys from its APG pattern.
- **Make a group of options one Tab stop**, in one of two ways. Either way, read the enabled items from the DOM, so the order matches the screen.
  - **Roving `tabIndex`:** the active item has `tabIndex={0}` and the rest `-1`. Arrow keys move and wrap, and Home and End jump (`tabs.tsx`, `menu.tsx`).
  - **`aria-activedescendant`:** focus stays on the combobox, and the attribute points at the active option (`select.tsx`).
- **Never use a positive `tabIndex`.** Use `tabIndex={0}` only on a named scrolling region (`DataTable`'s `role="region"` with `aria-label`) or a tab panel. Use `-1` for an element focused from code.
- **Follow the reading direction with arrow keys.** In right-to-left, Left moves toward the end (`tabs.tsx`, `range-slider.tsx`).
- **Close a menu or a select list on Tab**, and let focus move on. A panel left open behind the user covers content they can't reach.
- **Close only the innermost layer on Escape.**
  - A non-modal overlay registers with `useEscapeKey` (`lib/dismiss.ts`). It answers only the newest layer and calls `preventDefault()`, so an enclosing `<dialog>` stays open. It ignores a press already handled and a press during IME composition.
  - A `<dialog>` handles Escape through its `cancel` event. When `dismissible={false}` or `busy`, `modal-dialog.tsx` prevents `cancel` and also sets `closedby="none"`, because Chrome closes on a second Escape even when `cancel` is prevented.
- **Keep a busy control focusable.** A loading `Button` sets `aria-disabled` and `aria-busy` and ignores clicks in its handler. The `disabled` attribute would drop focus to `<body>`, and `aria-busy` would never be announced (`button.tsx`, `DISABLED` in `scales.ts`).

## Move and show focus

- **Move focus into an overlay when it opens, and back to its opener when it closes.** Modals use `useModalDialog` (`modal-dialog.tsx`), which records the opener before `showModal()` and refocuses it on close. Non-modal panels use `useReturnFocus` (`lib/focus.ts`), which returns focus only when it was lost, so a click elsewhere keeps its focus.
- **Choose the first focused element on purpose.** In a modal, mark it `data-initial-focus` or pass `initialFocus`, since `autoFocus` does nothing on an element already mounted. `AlertDialog` starts on its cancel button, so Enter dismisses rather than confirms. `Popover` focuses the first visible control in its content, and `Select` keeps focus on its combobox.
- **Trap focus only in a modal, and let the browser do it.** `showModal()` makes the rest of the page inert. `Popover`, `Menu`, `Select` and `Tooltip` aren't modal. They close when a click or focus lands outside them (`useDismiss`), and never trap focus.
- **Make content `inert` while it's being replaced**, and put its announcement outside the inert part (`BusyWrap` in `busy-shared.tsx`). Because `inert` drops focus to the page, `useFocusHeldWhileInert` holds focus on the wrapper and gives it back when the wait ends.
- **Move focus to a neighbor when the focused part is removed.** An `Alert`, `Tag` or banner uses `keepFocusNearby` (`lib/refs.ts`), so focus moves to the next control instead of falling to `<body>`. A closing toast moves focus to the next toast's close button, or back to where it was before.
- **Always show focus.** Use `FOCUS_RING` or `FOCUS_RING_INSET` from `scales.ts`: a 2px `--border-focus` outline on `:focus-visible`. `base.css` sets the same outline as the default for every element.
- **Show focus somewhere else if you remove an element's outline.** Draw it on the parent with a `has-[…:focus-visible]` variant, not `:focus-within`, so a mouse click doesn't show it (`accordion.tsx`, the linked cell in `data-table.tsx`). Hide an outline with `outline-hidden`, which forced colors still draws (`input-group.tsx`).
- **Show hover-only controls on keyboard focus and touch too**, with `group-has-[:focus-visible]:opacity-100 pointer-coarse:opacity-100` (`photo-grid.tsx`).
- **Keep DOM order the same as visual order.** Reverse with CSS (`flex-row-reverse`, `flex-col-reverse`) only when the reversed parts hold no more than one focusable element, as in `Switch` with `labelPlacement="start"`.

## Size targets, motion and pointer input

- **Make every target at least 24 by 24 CSS pixels** (2.5.8). Where the visible control is smaller, add `TARGET_FLOOR` from `scales.ts`, which grows the hit area to 24px at any density (`Tag`'s remove button, `Checkbox`). Padding alone isn't enough, because it shrinks with `--density`.
- **Respect reduced motion.** Under `prefers-reduced-motion: reduce`, `base.css` shortens every animation and transition to 0.01ms, so `animationend` still fires. Use `motion-safe:` only for decoration nothing waits on (`overlay.tsx`, `progress-bar.tsx`). An exit animation that code waits on keeps its class (`toast.tsx`).
- **Never remove content while someone reads it.** Toast timers pause on hover and on focus inside the stack, and a toast with an `action` has no timer by default. A tooltip shows on focus, stays while the pointer moves onto it, and closes on Escape (1.4.13).
- **Give every pointer action a keyboard equivalent.** Escape closes an overlay as a backdrop click does. A drag on `RangeSlider` also works with arrow, Page, Home and End keys (2.5.7).

## Use color and contrast

- **Color with theme roles only**, as AGENTS.md, Styling and themes, describes.
- **Check contrast on the tokens, not by eye.** `PAIRS` in `packages/cli/src/contrast.ts` lists every text pair at 4.5:1 and every focus and border pair at 3:1, in light and dark. Add each new pair a component paints to `PAIRS` (the `adire-ui-theme` skill).
- **Check the increase-contrast modes at AAA.** In the two high-contrast modes, text pairs need 7:1 and UI pairs 4.5:1. This is a deliberate exception: WCAG has no rule for the `prefers-contrast: more` setting, so readers who turn it on get more than AA.
- **Never show meaning by color alone.** A tone also has an icon or words (`Alert`), the current step has `aria-current="step"` and a mark (`Stepper`), a link in running text is underlined (`LINK_VARIANT_CLASSES`), and an error has text.
- **Give forced colors a fallback.** Forced colors mode drops background colors and images, so anything that relies on one needs a border, an outline or a system color. Add a one-line comment saying why. For a selected state, use `Highlight` and `HighlightText` with `forced-color-adjust-none` (`segmented-control.tsx`, `pagination.tsx`). More examples are in [references/helpers.md](references/helpers.md).

## Announce changes

- **Announce a status without moving focus** (4.1.3), from a live region that exists before its text changes. Render the region on every render and change only its text: `BusyWrap` renders `<p aria-live="polite" aria-atomic="true" className="sr-only">` with an empty string when idle.
- **Fill a region one render after it mounts.** Screen readers often skip a region that appears with its text already in it. A component that announces as it appears (`Alert` with `live`, the state panels, each toast) renders its words through `LiveText` (`live-shared.tsx`).
  - Base can't import from composites, so a labeled `Spinner` does the same with its own effect.
  - Put only the words inside the region. A panel's actions and a toast's buttons sit outside it.
  - Never nest live regions. The `Toaster` stack is a labeled `role="region"` that isn't live, and each toast inside is `role="status"`.
- **Announce politely by default.** Interrupt only for what must interrupt. `Alert` maps its `live` prop through `LIVE_ROLES` in `scales.ts` (`off`, `polite` as `status`, `assertive` as `alert`). It defaults to `off`, which suits a message already present on load, and to `assertive` for a `danger` alert with `reveal`, which scrolls it into view.
- **Announce a list's result after a search, filter or page change** through `DataTableAnnouncer` (`role="status"`), so the user hears the count without leaving the search field.
- **Tie a field error to its control.** Render the error after the description, add its id to `aria-describedby`, and set `aria-invalid` on the control.
  - Style the error state with the `aria-invalid:` variant, not the `error` prop, so a form library that sets only the attribute gets the same look (`input.tsx`).
  - `Field` gives a label, description and error to a control that can't take them itself, by cloning it with the id, `aria-describedby`, `aria-invalid` and `aria-required`.
  - **Don't make a field error a live region.** No `role="alert"` or `aria-live` on it: a screen reader can read it twice, and an error that appears already filled often isn't announced at all. The app announces errors on submit, by moving focus to the first invalid field or an error summary.
- **Mark loading states.** A skeleton is `aria-hidden` and the area it fills has `aria-busy`. A `Spinner` with a `label` renders `role="status"`. Inside a component that already announces, such as a loading `Button`, the spinner has no label.

## Support right-to-left

- **Use logical classes only:** `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s` and `rounded-s`. Never use `ml-`, `pl-`, `left-` or `text-left`.
- **Say `start` and `end` in placement props.** `lib/anchor.ts` turns them into left and right in one place, and swaps them when the anchor renders right-to-left.
- **Flip directional icons with `rtl:-scale-x-100`** (`pagination.tsx`, `breadcrumbs.tsx`). A transform with no logical form gets an `ltr:` and `rtl:` pair (`range-slider.tsx`).
- **Give numbers in mixed text `dir="auto"`**, so a value reads correctly on a right-to-left page (`range-slider.tsx`).

## Check it

Run the automatic checks and the checks by hand together. Neither replaces the other.

- **Axe runs on every story as a test.** `apps/storybook/.storybook/preview.tsx` sets `a11y.test` to `"error"` and lists every WCAG 2.2 A and AA tag, plus `best-practice`, so `target-size` runs and any violation fails. Never lower it to `"todo"` and never turn a rule off to pass.
- **The canary fails on purpose.** `apps/storybook/canary/canary.stories.tsx` renders a nameless button and two 10px targets. `scripts/test-passes.mjs` expects those violations, so a setup where Axe stops running can't pass.
- **Every story runs in every pass** in `apps/storybook/.storybook/passes.ts`. Each pass checks that its media setting reached the browser. The forced-colors pass skips `color-contrast`, because Axe reads the author's colors, not the forced ones.
- **Every interactive component has keyboard `play` stories** that tab to it, use its keys, assert focus with `toHaveFocus()` and assert state by role and name. Back each with a negative check, such as focus returning or only the inner layer closing. The `adire-ui-stories` skill covers writing them.
- **Reflow and text spacing run as passes:** every story at 320px wide with nothing scrolling sideways (1.4.10), and with WCAG's text spacing values applied with nothing cut off (1.4.12).
- **A component where something mirrors ends its story file with a `RightToLeft` story, and every story file has a screen-reader test** in `apps/storybook/tests/screen-reader/`, which records what Guidepup's virtual screen reader says (the `adire-ui-stories` skill).
- **`pnpm check:theme`** runs `adire-ui theme check` over every theme, the same check apps run on theirs.
- **Check by hand** with the steps in `CONTRIBUTING.md`, Check accessibility:
  - VoiceOver on a Mac with `pnpm --filter @adire-ui/storybook screen-reader voiceover`, and NVDA through the Screen readers workflow;
  - TalkBack on Android, for touch gestures;
  - the gallery's forced colors, right-to-left, dark and Compact screenshots;
  - 200% zoom, a 320px-wide window (1.4.10) and WCAG's text spacing values (1.4.12).

## Known screen-reader gaps

- **`Accordion` headings inside `<summary>`.** JAWS and TalkBack are reported to read `<summary>` as a button and skip the heading inside it. This is a screen-reader gap, not a bug to fix: `Accordion` stays on `<details>`. Check it by hand with both when you change `accordion.tsx`.
