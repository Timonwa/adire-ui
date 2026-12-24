---
name: adire-accessibility
description: "How Adire's components meet WCAG 2.2 AA: elements, names, keyboard, focus, contrast, announcements and right-to-left, and how tests check them. Use when building or reviewing a component's markup, keyboard or focus behavior, an announcement or a color token."
---

# Build accessible components

Use this skill when you build or change a component's markup, its keyboard or focus behavior, what it announces, or the colors it uses. Every Adire component meets WCAG 2.2 AA, and the tests in How it's checked fail when one doesn't.

People use Adire's components with screen readers, the keyboard alone, screen magnifiers, voice control and Windows' forced colors mode. Build for all of them.

A component is one part of a page, so it never adds page structure: no `<main>`, no `<h1>`, no landmarks, no skip link. Those, the page title and `<html lang>` belong to the app that uses it.

## Use the right element

- **Choose the element by what the content is, then style it.**
  - An action is a `<button type="button">`.
  - A link to a URL is an `<a href>`, rendered through `Link`.
  - A modal is a `<dialog>`.
  - Content that opens and closes is `<details>` with `<summary>`.
  - Related controls are a `<fieldset>` with a `<legend>` (`field-group.tsx`).
  - Data rows are a `<table>` with `<th scope>`.
  - Label and value pairs are a `<dl>`.
  - A list is a `<ul>` or `<ol>`.
- **Never a `<div>` with `onClick`.**
- **Give every `<button>` a `type`.** Without one, a button inside a form submits it.
- **Wrap the native input for form controls.** `Checkbox`, `Radio`, `Switch`, `NativeSelect` and `Input` do, and `forms.css` styles them without `appearance: none`, which would break forced colors and printing.
- **Use the platform's widgets where they exist.** `Accordion` is `<details>`, using `name` for the one-open-at-a-time variant. Its heading sits inside `<summary>`; JAWS and TalkBack are reported to read `<summary>` as a button and skip the heading (check it by hand with both), a screen-reader gap that `<details>` can't fix, and not a bug to fix in Adire. `Dialog`, `Modal` and `Drawer` are a `<dialog>` opened with `showModal()`.
- **Add `role="list"` to a list styled `list-none`.** Safari stops announcing it as a list otherwise, unless it sits inside a `<nav>` (`bullet-list.tsx`, `avatar-group.tsx`).
- **Add a `role` only when no element fits**, such as tabs, a menu, a select or a slider. Then follow its WAI-ARIA Authoring Practices pattern in full: every role, state and key. A role without its keys is worse than none.
- **Let the app choose heading levels.** A component that renders a heading takes the level as a prop with a named type, because only the app knows the page's outline: `headingLevel` on `Card`, `Accordion` and `Alert` (`CardHeadingLevel = 2 | 3 | 4 | 5 | 6`), `titleAs` on `DataTable`. The heading's size comes from classes, never from its level.

## Give every control a name

- **Make the type require a name.** A field takes a visible `label` or an `aria-label`, and TypeScript rejects neither (`input.tsx`, `checkbox.tsx`):

  ```tsx
  | { label: ReactNode; "aria-label"?: string }
  | { label?: ReactNode; "aria-label": string }
  ```

  `IconButton` requires `label`. `Image` requires `alt`, empty for a decorative image, and keeps the name as `role="img"` with `aria-label` when the image fails to load.

- **Keep the name to the label's text.** The `<label>` wraps only the label text. A description reaches the control through `aria-describedby`, never inside the label (`checkbox.tsx`).
- **Add to `aria-describedby`, never replace it.** The caller's ids come first, then the description, error and counter that are showing, so a form library can pass its own:

  ```tsx
  const describedBy =
    [consumerDescribedBy, label && description ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  ```

- **Make ids with `useId()`** and derive the rest from it (`${inputId}-description`, `${inputId}-error`). Point at an id only while its element is rendered.
- **Make every word a prop.** Every visible or spoken word a component uses comes from a prop, such as `closeLabel` or a `labels` object, so apps can translate it. The defaults are short, plain English.
- **Put the visible label inside the accessible name** (2.5.3), so voice control users can say what they see. A confirm button names the action ("Delete order", not "OK").
- **Mark a required field visually only:** `<span aria-hidden="true">*</span>` beside the label, with `required` or `aria-required` on the control doing the announcing.
- **Hide decoration from screen readers.** A decorative icon, a separator character or a skeleton gets `aria-hidden="true"`. Never put `aria-hidden` on something focusable. Text meant only for screen readers uses `sr-only`, like `ExternalLink`'s "opens in a new tab".

## Make it work from the keyboard

- **Everything works by keyboard, and only a modal holds focus inside it.** Native elements bring Enter, Space and disabled behavior; a custom widget adds the keys from its pattern.
- **A group of options is one Tab stop.** Use one of two ways:
  - **Roving `tabIndex`:** the active item has `tabIndex={0}` and the rest `-1`. Arrows move and wrap, Home and End jump (`tabs.tsx`; `menu.tsx` moves focus to each item).
  - **`aria-activedescendant`:** focus stays on the trigger, and the attribute points at the active option (`select.tsx`).

  Either way, read the enabled items from the DOM, so the order matches the screen.

- **Never a positive `tabIndex`.** Use `tabIndex={0}` only for a named scrolling region (`data-table.tsx`, a `role="region"` with `aria-label`) or a tab panel (`tabs.tsx`), and `-1` for an element focused from code.
- **Follow the reading direction with arrow keys.** In right-to-left, Left moves toward the end (`range-slider.tsx`).
- **Close a menu or a select's list on Tab**, and move on. Never leave a panel open behind the reader.
- **Close only the innermost layer on Escape.**
  - Non-modal overlays register with `useEscapeKey` in `overlay-shared.tsx`. It listens once on the document, answers only the newest layer and claims the key, so a `<dialog>` around it stays open. It ignores a press already handled and a press during IME composition.
  - A `<dialog>` handles its own Escape through its `cancel` event. `dismissible={false}` or `busy` blocks it and sets `closedby="none"`, because Chrome closes a dialog on a second Escape even when `cancel` is blocked.
- **Keep a busy control focusable.** A loading `Button` uses `aria-disabled` and ignores clicks in its handler, because `disabled` would drop focus to `<body>` and stop `aria-busy` being announced (`button.tsx`, `DISABLED` in `scales.ts`).

## Move and show focus

- **Move focus into an overlay when it opens, and back to its opener when it closes.** Modals use `useModalDialog` (`modal-shared.tsx`), which records the opener before `showModal()` and refocuses it on `close`. Non-modal panels use `useReturnFocus` (`overlay-shared.tsx`).
- **Choose the first focused element on purpose.**
  - In a modal, mark it `data-initial-focus` or pass `initialFocus`; `autoFocus` doesn't work on an element that's already mounted.
  - `Dialog` starts on its cancel button, so Enter dismisses rather than confirms.
  - `Popover` focuses the first visible control in its content.
  - `Select` keeps focus on its field.
- **Let only a modal trap focus, and let the browser do it:** `showModal()` makes the rest of the page inert. `Popover`, `Menu`, `Select` and `Tooltip` aren't modal. They use `popover="manual"` to sit above the page, close when the reader clicks or tabs outside (`useDismiss`), and never trap focus.
- **Make content `inert` while it's being replaced**, and put its announcement outside the inert part (`busy-shared.tsx`). Because `inert` drops focus to the page, `useFocusHeldWhileInert` holds focus on the wrapper and gives it back when the wait ends (`BusyWrap`, Modal's footer).
- **Always show focus.**
  - The focus ring is `FOCUS_RING` or `FOCUS_RING_INSET` from `scales.ts`: a 2px `--border-focus` outline on `:focus-visible`, with the same default in `base.css`.
  - If you remove an element's outline, show focus on another element instead. Remove it with `outline-hidden`, which forced colors still draws (`input-select.tsx`).
- **Draw a parent's ring with `has-[:focus-visible]`**, not `:focus-within`, so a mouse click doesn't show it (`accordion.tsx`, a linked cell in `data-table.tsx`).
- **Show hover-only controls on keyboard focus and touch too:** `group-has-[:focus-visible]:opacity-100 pointer-coarse:opacity-100` (`photo-grid.tsx`).
- **Keep the DOM order the same as the visual order.** Reorder with CSS (`order`, `flex-col-reverse`) only when nothing focusable moves, such as a `<dl>` that shows the value above its term.

## Size, motion and pointer

- **Make every target at least 24 by 24 CSS pixels** (2.5.8). Where the visible part is smaller, `TARGET_FLOOR` in `scales.ts` keeps the hit area at 24px at any density (`Tag`'s close button). Padding alone isn't enough, because it shrinks with `--density`.
- **Respect reduced motion.** Under `prefers-reduced-motion: reduce`, `base.css` shortens every animation and transition to almost nothing, so `animationend` still fires. Use `motion-safe:` only for decoration nothing waits on (`overlay.tsx`, `progress-bar.tsx`). An exit that waits on `animationend` keeps its class (`toast.tsx`).
- **Never remove content while someone is reading it.** Toast timers pause on hover and on focus inside the stack, and a toast with an `action` has no timer by default. A tooltip shows on focus, stays while the pointer moves onto it, and closes on Escape (1.4.13).
- **Give every pointer action a keyboard equivalent.** Clicking a backdrop closes an overlay, and so does Escape. A drag can also be done by click or key (`range-slider.tsx`).

## Color and contrast

- **Use theme roles only** for color (AGENTS.md, Styling and themes).
- **Check contrast on the tokens, not by eye.** `PAIRS` in `packages/cli/src/contrast.ts` lists each text and background pair, checked at 4.5:1, and each focus or input border, checked at 3:1. Both are checked in light, dark and the two high-contrast modes, where the minimums rise to 7:1 and 4.5:1. That is AAA, and it's deliberate: WCAG has no rule for the increase-contrast setting, so Adire gives readers who turn it on more than AA. Every other mode is checked at AA. Add a new readable pair to `PAIRS` (the `adire-theme` skill).
- **Never show meaning by color alone.**
  - A tone also has an icon or words (`Alert`).
  - The current step has `aria-current="step"` and a mark (`Stepper`).
  - A link in running text is underlined (`LINK_VARIANTS`).
  - An error has text.
- **Give forced colors a fallback.** Forced colors mode removes background colors, so anything that relies on one gets a system color instead, with a one-line comment saying why:
  - `forced-colors:border forced-colors:border-[CanvasText]` on `Card` and `Alert`;
  - `forced-colors:underline` on the selected tab (`tabs-shared.tsx`);
  - `forced-colors:bg-[Highlight]` on the checked segment (`segmented-control.tsx`);
  - a border on `Switch`'s track and on `ProgressBar`.

## Announce changes

- **Announce a status without moving focus** (4.1.3), from a live region that exists before its text changes. Render the region always and change only its text: `busy-shared.tsx` renders `<p aria-live="polite" aria-atomic="true" className="sr-only">` with an empty string when idle.
- **Fill a region one render after it mounts.** A region that appears already full often isn't read at all. A component that announces as it appears (an `Alert` with `live`, the state panels, each toast) renders its words through `LiveText` (`live-shared.tsx`), which does this.
  - Base can't import `LiveText`, so a labeled `Spinner` does the same with its own effect.
  - Only the words are inside the region: a panel's actions and a toast's buttons sit outside it.
  - Never nest one live region inside another: the `Toaster` stack isn't live, but each toast is.
- **Move focus to a neighbor when the focused part disappears.** When a toast or an alert closes, focus moves to the next toast's close button, to the control after the alert, or back to where it was before. Never let it fall to the page.
- **Announce politely by default.** Use assertive only for what must interrupt. `Alert` maps `live` through `LIVE_ROLES` (`off`, `status`, `alert`); `off` is right for a message present when the page loads. Toasts are `role="status"`.
- **Announce a list's result after a search, filter or page change** through `DataTableAnnouncer` (`role="status"`), so the reader hears the count without leaving the search box.
- **Show a field error below the description**, with `role="alert"` and its id in `aria-describedby`, and set `aria-invalid` on the control.
  - Style errors from `aria-invalid:`, not from the `error` prop, so a form library that sets only the attribute still gets the look (`input.tsx`).
  - `Field` adds a label, description and error to a control that can't take them itself, by cloning it with the id, `aria-describedby`, `aria-invalid` and `aria-required`.
- **Mark loading states.** A skeleton is `aria-hidden`, the area it fills has `aria-busy`, and a `Spinner` with a label renders `role="status"`. Inside a component that already announces, such as a loading button, the spinner is silent.

## Support right-to-left

- **Use logical classes only:** `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`, `rounded-s`. Never `ml-`, `pl-`, `left-` or `text-left`.
- **Say `start` and `end` in placement props.** `overlay-shared.tsx` turns them into Floating UI's left and right in one place, and swaps them when the anchor is right-to-left.
- **Flip directional icons with `rtl:-scale-x-100`** (`pagination.tsx`, `breadcrumbs.tsx`). A transform with no logical form gets an `ltr:` and `rtl:` pair (`range-slider.tsx`).

## How it's checked

Every component is checked two ways together: the automatic checks run on every change, and the checks by hand are done alongside them. Neither replaces the other.

- **Axe runs on every story as a test**, with WCAG 2.2 AA listed in full so `target-size` runs, and any violation fails the run (`apps/storybook/.storybook/preview.tsx`).
  - Never lower it to `"todo"`, and never turn a rule off to pass.
  - A setup file that calls `setProjectAnnotations` stops Axe loading. The canary story in `apps/storybook/canary/` fails on purpose, so a run where Axe isn't working can't pass.
- **Every story runs in every pass** (`apps/storybook/.storybook/passes.ts`): light, dark, increased contrast in light and dark, right-to-left, forced colors, the Compact style, WebKit and Firefox. Axe's `color-contrast` rule is off in forced colors, since it reads the author's colors. Each pass checks that its setting reached the browser.
- **Every story file has a `RightToLeft` story** that checks the mirrored layout from element positions and the keys that reverse, **and a screen-reader test** in `apps/storybook/tests/screen-reader/` (the `adire-stories` skill).
- **Every interactive component has keyboard `play` stories:** tab to it, operate it with keys, check focus with `toHaveFocus()`, and check state by role and name. Check the negative too: focus returns, and the inner layer closes while the outer one stays. Writing them is in the `adire-stories` skill.
- **`pnpm check:contrast` and `pnpm check:theme`** run `adire check` over every theme, the same check apps run on theirs.
- **Check by hand** with:
  - `pnpm --filter @adire/storybook screen-reader voiceover` on a Mac (the Screen readers workflow runs NVDA);
  - TalkBack on Android;
  - the gallery's forced-colors and right-to-left screenshots;
  - 200% zoom and a 320px-wide window.

  `CONTRIBUTING.md`, Check accessibility, has the commands.
