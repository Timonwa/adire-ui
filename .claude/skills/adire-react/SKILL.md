---
name: adire-react
description: How Adire's component code is written. TypeScript under strict and noUncheckedIndexedAccess, React 19 idioms (derive don't sync, effects for external systems, useEffectEvent, ref as a prop, the React Compiler test), the shape of a reusable component's props and parts, Tailwind v4 classes from tokens and scales.ts, one design vocabulary, and naming beyond AGENTS.md. Use when writing or reviewing any file in packages/registry/src/base, packages/registry/src/components or packages/registry/src/lib.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Writing Adire code

The project rules are in AGENTS.md (Code, Naming, Styling and themes); `adire-component` is the order of work. This file is how the code inside a component, hook or helper is written. Every rule here holds for a file an app installs and owns, in any React setup.

## TypeScript

- No `any`, no `@ts-ignore`, no non-null `!`. Take `unknown` where a value's type isn't known and narrow it with `instanceof`, `typeof` or a type guard, as `useDismiss` does with `event.target instanceof Node` (`packages/registry/src/components/overlay-shared.tsx`).
- `as` is allowed only for `as const` and for a narrowing the code proves but the compiler can't follow, such as splitting a destructured union after a check (`packages/registry/src/base/button.tsx`, the `rest.href !== undefined` branch). Never use `as` to make data fit a type.
- Annotate parameters, exported return types and props; let locals infer.
- Word sets are `as const` arrays with the type derived from them: `export type Size = (typeof SIZES)[number]` (`packages/registry/src/lib/scales.ts`). No `enum` or value `namespace`.
- `satisfies` checks a value against a type and keeps its literals: `POPOVER_RADII = [...] as const satisfies readonly Radius[]` (`packages/registry/src/components/popover.tsx`).
- A prop that accepts fewer steps than a ladder narrows the ladder's type instead of writing a second list: `export type DataTableRadius = Exclude<Radius, "full">` (`packages/registry/src/components/data-table.tsx`).
- Props that change the element a component renders are a discriminated union on the deciding prop, as `ButtonProps` and `CardProps` are on `href`.
- A list component is generic over its record (`DataTable<Row>`, `DataGrid<Row>`), so apps pass their own rows without a cast.
- Under `noUncheckedIndexedAccess`, `array[i]` and `record[key]` can be `undefined`; handle it with `?.` or `??`, never `!`. A `Record<Size, string>` indexed by a `Size` needs no check.
- Use `import type` or inline `type` for type-only imports.

## React 19

- Render is pure: no side effects, no mutation of props or state, no `Date.now()` or `typeof window` in render. Timing and browser reads belong in effects or handlers (`packages/registry/src/components/loading-state.tsx`, `useTimeout`).
- Derive during render whatever props or state determine. A value copied into state and kept in step by an effect is a bug: `Tabs` computes `const selected = value ?? uncontrolled` (`packages/registry/src/components/tabs.tsx`).
- Effects only synchronize with something outside React (a DOM property, a listener, a timer, a native `<dialog>`), and every effect cleans up. `Checkbox` sets `indeterminate`, which has no attribute, in an effect (`packages/registry/src/base/checkbox.tsx`).
- No `setState` straight in an effect body. Respond to a click in the handler, not in an effect that watches state.
- Logic an effect calls that must read the latest props without re-running the effect goes through `useEffectEvent`: `useEscapeKey` and `useDismiss` in `overlay-shared.tsx`, `resizeOnChange` in `packages/registry/src/base/textarea.tsx`.
- `useLayoutEffect` only to measure or register before paint (anchored panels, the Escape layer stack).
- A browser value read during render comes from `useSyncExternalStore` with a server snapshot (`packages/registry/src/components/toast.tsx`, `packages/registry/src/base/theme-mode-provider.tsx`).
- Ids come from `useId`, never a counter or a literal.
- `ref` is a regular prop; never `forwardRef`. When a component needs the element too, merge its ref with the caller's through `useMergedRefs` (`packages/registry/src/lib/refs.ts`).
- Read context with `use(Context)` and provide it with `<Context value={…}>`, never `.Provider` (`LinkProvider` in `packages/registry/src/base/link.tsx`).
- Reset a component for new data with a `key`, not an effect. Key lists by a stable id (`column.id`); an index key is only for a fixed placeholder list such as a skeleton's rows.
- A list of items shares one handler that reads `event.currentTarget.dataset`, as the tab keyboard handler reads `tab.dataset.value`.

## The React Compiler

- No `useMemo`, `useCallback` or `memo` by reflex: apps that enable the compiler memoize for us. Keep one only where an app without the compiler would re-render every context consumer, or where an identity must hold, with a comment saying which (`theme-mode-provider.tsx`, `refs.ts`).
- `packages/registry/tests/react-compiler.test.ts` fails on any function the compiler skips. When it fails, rewrite the code. Known patterns it rejects are named in a comment where they were rewritten: a conditional whose test is `a && b`, and conditionals inside `||` (`textarea.tsx`). Give each such value a name first.

## Component API

- Props extend the rendered element's own (`ComponentProps<"button">`) and spread onto it, so every attribute, handler, `aria-*` and `ref` reaches the element. Omit a native prop only when the component replaces it (`Omit<ComponentProps<"div">, "onChange" | "defaultValue">` in `tabs.tsx`).
- `className` is merged last through `cn()` so the caller's classes win. A guard that must survive the spread goes after it, as `Button`'s `onClick` does while `loading`.
- A stateful component works controlled and uncontrolled: `value` with `onValueChange`, or `defaultValue` alone. Internal state updates only when uncontrolled, and the callback fires either way (`select` in `tabs.tsx`).
- Look comes from the shared axes and their words: `variant`, `tone`, `size`, `radius` from `scales.ts`. A difference in look is a prop value, never a second component. A component that only needs the look exports a class getter, as `getButtonClasses` serves `IconButton`.
- A component that becomes a link takes `href` and renders through `Link` (with `linkAs` for one instance), so a button never wraps an anchor.
- No hard-coded copy, durations, limits or links inside a component. Visible text and accessible names come through `*Label` props, or a `labels` object with typed English defaults merged under the caller's (`PhotoGridLabels` and `{ ...DEFAULT_LABELS, ...labels }` in `packages/registry/src/components/photo-grid.tsx`).
- A region given nothing renders nothing: no empty wrapper, padding or landmark. `StatePanel` renders its text block, title, description and actions only when each has content (`packages/registry/src/components/state-shared.tsx`).
- State is styled through native and ARIA attributes the component already sets (`open:`, `disabled:`, `aria-invalid:`, `aria-expanded:`, `peer-checked:`, `group-open:`), not conditional class strings. `data-state` is not used.
- A component that waits on data ships a skeleton built on its own shell, so nothing shifts when data arrives (`DataTableSkeleton`, `PhotoGridSkeleton`). Data on screen being replaced takes `busy`, not `loading` (`BusyProps` in `packages/registry/src/components/busy-shared.tsx`).
- The component owns its behavior: open and close, focus in and back, outside press and Escape. The caller sets `open` and listens to `onOpenChange`. Overlays use the platform's top layer, a native `<dialog>` with `showModal()` (`modal-shared.tsx`) or the `popover` attribute (`popover.tsx`), never a portal or a z-index race.
- Prefer a native element that already has the behavior: `Accordion` is `<details>` and `<summary>`, which keeps it server-safe with no `"use client"`.

## Composition

- Parts are separate named exports (`Card`, `CardHeader`, `CardBody`), never static properties such as `Card.Header`, which a server component can't reach through a client module.
- A structured component ships the parts and, where there is a common case, a data-driven wrapper over them: `Accordion` takes `items` and renders `AccordionItem`s.
- Prefer `children` and slot props (`actions`, `media`, `start`, `end`) to render props; use a render function only when the caller needs values from inside (`renderItem`, `renderSkeleton` on `DataGrid`).
- Internals two or more components share live in a `*-shared.tsx` file, and behavior two components share becomes a hook there (`useDismiss`, `useEscapeKey`, `useReturnFocus`).

## Hooks and helpers

- A hook does one thing, takes its inputs as parameters and keeps no module state that one caller could leak into another, except a store meant to be shared and read through `useSyncExternalStore` (the toast queue, the Escape layer stack).
- A hook returns a named object once it returns more than two values.
- A helper is pure and lives in `packages/registry/src/lib/`; reuse it instead of writing the logic inline again.

## Tailwind classes

- Tokens only. Colors are roles (`bg-surface-raised`, `text-muted`, `border-border`), never ramp steps or literals. Spacing, radius, shadow (`shadow-1` to `shadow-4`) and duration (`duration-fast`, `duration-base`, `duration-slow`) come from the theme.
- An arbitrary value is allowed only where no token fits, with a one-line comment: a custom property the parts read (`[--card-pad:1rem]` in `packages/registry/src/components/card.tsx`), a reading measure (`max-w-[46ch]` in `state-shared.tsx`), a system color under `forced-colors:`.
- Class names are complete strings in a `Record<Axis, string>` map. A map one component uses stays in its file; a map two use moves to `scales.ts` (`FIELD_TEXT`, `RADII`, `SURFACE_TONES`).
- Use logical properties so layouts flip in right-to-left text: `ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `border-s` (`ps-9` and `end-3` in `packages/registry/src/components/search-input.tsx`). Code that reads pointer positions handles RTL itself (`range-slider.tsx`).
- `cn()` uses plain `tailwind-merge`, which doesn't know Adire's custom utilities. It reads `text-control` as a color, so `cn("text-control", "text-muted")` drops the size; and `shadow-cta` doesn't merge with another shadow. Don't put a custom utility and a utility of the same kind in one `cn()` call.
- Animate `transform`, `opacity` and colors, never layout properties, and never `transition-all`. `base.css` shortens every animation under `prefers-reduced-motion: reduce`; mark decorative motion `motion-safe:` as well (`packages/registry/src/base/overlay.tsx`).
- Focus and disabled styles come from `FOCUS_RING`, `FOCUS_RING_INSET` and `DISABLED` in `scales.ts`, never written again by hand.

## One design vocabulary

- One word means one thing on every component: `size` is the `SIZES` ladder, `radius` is `RADIUS_STEPS`, `tone` is `TONES`, a passive surface's `variant` is `PASSIVE_VARIANTS`. Before adding an axis or a word, find the component that already has it and reuse its type.
- Status tones (`success`, `warning`, `danger`, `info`) mean only their status. Decoration uses `primary`, `secondary` or `neutral`. A status also carries an icon or text.
- Every surface, panel and overlay takes its look from the shared constants (`PANEL`, `SCRIM`, the elevation ramp), not its own mix of border and shadow.
- Search `packages/registry/src/` before building: a new need is often an existing component with a prop added. Never paste a near-copy; the `-firebase` twins are the one recorded exception (AGENTS.md, Firebase twins).
- Design every state, not only the default: hover, visible focus, active, disabled, loading, busy, empty and error, in light, dark and both high-contrast modes.
- Muted, helper and placeholder text keep 4.5:1 contrast; only disabled controls are exempt. `pnpm check:contrast` checks the theme pairs, not a new pairing a component invents.

## Names beyond AGENTS.md

- Functions start with a verb (`getButtonClasses`, `getNextLayerOrder`); event handlers inside a component are `on<Event>` or `handle<Thing>`; hooks are `use<Subject>`.
- Full words, never `btn`, `val`, `tmp` or a bare `data`. `i` is fine in a tight loop.
- A type that isn't a component's props never ends in `Props`; types never end in `Type`. Generic parameters are `T`, or descriptive names (`Row`, `Item`, `TFilterKey`) once there are several or the meaning helps.
- One name per symbol: never rename on import.
- An intentionally unused parameter starts with `_`.

## Before you finish

- Would it work unchanged in another app, router and React setup?
- Is any string, duration, size or link hard-coded that a caller might want different?
- Does every native attribute, `ref` and `className` reach the element?
- Does the caller have to manage animation, focus or lifecycle the component could own?
- Does `pnpm --filter adire-ui test` pass, including the React Compiler and slot checks?
