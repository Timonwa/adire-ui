---
name: adire-ui-components
description: How Adire UI's components, hooks, and helpers are built in packages/registry/src/. Covers picking the tier and file, writing server-safe React 19 code that passes the React Compiler test, shaping props and parts (native props, ref, className, controlled and uncontrolled state, callbacks, labels, compound parts, form values), styling with theme tokens and scales.ts, naming every prop, type, slot, and file, and renaming without breaking apps. Use when adding, changing, reviewing, or renaming anything in packages/registry/src/base, src/composites, or src/lib.
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Build Adire UI components

Use this skill when you add, change, review, or rename a component, a `*-shared.tsx` file, or a helper in `packages/registry/src/`. It's for maintainers, outside contributors, and the coding agents they work with.

Every file here installs into an app as source the app owns, and runs in any React setup: a framework router, a Vite app, or a custom one. Write each rule so it holds in an app you've never seen.

Other skills own the rest of the job; link to them rather than repeating them:

- **Markup, keyboard, focus, announcements, and right-to-left:** the `adire-ui-accessibility` skill.
- **Stories, play tests, screen-reader tests, and unit tests:** the `adire-ui-stories` skill.
- **Theme tokens, CSS variables, and what a token is named:** the `adire-ui-theme` skill.
- **The component's docs page, comments, and registry descriptions:** the `adire-ui-docs` skill. Creating or changing a component includes them, in the same branch and pull request: [references/checklist.md](references/checklist.md) has every step.

Lookup material is in `references/`:

- [references/checklist.md](references/checklist.md): the steps, in order, to add or change a component.
- [references/names.md](references/names.md): naming patterns with examples, and the word-set constants in `scales.ts`.

## Pick the tier and the file

- **Search `packages/registry/src/` before you build.** A new need is often an existing component with one more prop. Never paste a near-copy of a component; the Firebase twins are the one recorded exception (AGENTS.md, Firebase twins).
- **Base renders one element.** A button, an input, a badge: `packages/registry/src/base/`. The one exception is a component that only sets several of the same base component side by side, such as `AvatarGroup` or `ChipGroup`, which stays in base beside it. Base imports only other base files and `src/lib/`; `packages/registry/tests/registry.test.ts` fails on a base file that imports from `@/ui/composites/`, because installing a button must never fetch a table.
- **Anything put together from other components is a composite.** A dialog, a select, a data table: `packages/registry/src/composites/`. A block (a page section) and a template (a whole page) are names kept for later tiers; don't put either in `composites/`.
- **Internals two or more components share go in a `*-shared.tsx` file** in `src/composites/`, named for what it holds: `busy-shared.tsx`, `live-shared.tsx`, `state-shared.tsx`. It installs as its own registry item, marked `"meta": { "support": true }` in `registry.json`, as is any file in `src/composites/` that isn't a component of its own (`modal-dialog.tsx`, `paging.tsx`, `list-controls.tsx`): the story check, the docs check, and the website's catalogs read that mark.
- **A hook or helper an app can use on its own goes in `src/lib/`, in a file named for its job:** `focus.ts`, `dismiss.ts`, `anchor.ts`, `state.ts`, never in a `*-shared.tsx` file, because its import path is part of its API.
- **A pure helper or a hook a base file needs goes in `src/lib/`**, since base can't import from `composites/`. It installs to the app's `<lib>/utils/` folder and is imported as `@/lib/utils/<name>` (`useMergedRefs` in `lib/refs.ts`, `keepFocusNearby` in `lib/focus.ts`). Add its path to `packages/typescript-config/registry.json`, which lists each lib file by name.
- **Name the file in kebab-case, flat in its tier:** `search-input.tsx`, never a folder per component. The file name is the item name and the import path, so `@/ui/composites/search-input` exports `SearchInput`.
- **Import through the registry's aliases:** `@/ui/base/<name>`, `@/ui/composites/<name>`, and `@/lib/utils/<name>`, never a relative path. The CLI's `rewriteImports` (`packages/cli/src/install.ts`) swaps `@/ui/` and `@/lib/` for the app's own aliases, and a relative path would break when the tiers install to different folders.
- **Order imports:** React, external packages, internal aliases, then relative paths.

## Write the component

### Keep it server-safe

- **Leave `"use client"` off unless the file needs it:** a hook, context, a browser API, or an event handler rendered on every use. `Card`, `Accordion`, `Pagination`, and `Badge` have none, so a server page renders them with no client JavaScript.
- **Put `"use client"` on the first line when you need it**, above the imports.
- **Leave it off where a server page passes a function prop**, such as `Pagination`'s `href` builder. A server component can't pass a function into a client component.
- **Prefer a native element that already has the behavior:** `Accordion` is `<details>` and `<summary>`, which open and close with no React state, so the file stays server-safe.
- **Make no network calls.** A component takes data and reports intent; the app fetches. `DataTable` never sorts or pages its own data: it calls `onSortChange` and `onPageChange` and renders the rows it's given.
- **Never use `dangerouslySetInnerHTML`.** `ThemeModeScript`'s fixed inline script is the one exception.

### Write strict TypeScript

The repo compiles with `strict` and `noUncheckedIndexedAccess`, so the code passes the strictest settings an app might use.

- **Never use `any`, `@ts-ignore`, `@ts-expect-error`, or a non-null `!`.** Take `unknown` and narrow it with `instanceof`, `typeof`, or a type guard, as `useDismiss` does with `event.target instanceof Node` (`lib/dismiss.ts`).
- **Handle the `undefined` an index can return** with `?.` or `??`: `tabs[index]` is `HTMLButtonElement | undefined`. A `Record<Size, string>` indexed by a `Size` needs no check.
- **Use `as` only for `as const`** or a narrowing the code proves but the compiler can't follow, such as splitting `ButtonProps` on `href` (`button.tsx`). Never use `as` to make data fit a type.
- **Make props that change the rendered element a discriminated union** on the prop that decides, as `ButtonProps` and `CardProps` are on `href`.
- **Make a list component generic over its record** (`DataTable<Row>`, `CardGrid<Row>`), so apps pass their own rows without a cast.
- **Build word sets from a constant:** `export const SIZES = [...] as const` with `export type Size = (typeof SIZES)[number]`. No `enum` and no value `namespace`. Use `satisfies` to check a subset against its ladder and keep its literals (`POPOVER_RADII` in `popover.tsx`).
- **Annotate parameters, props, and exported return types; let locals infer.** Use `import type` or an inline `type` for type-only imports.
- **Export every type an exported component, prop type, or function uses.** `registry.test.ts` fails on a hidden one, because an app would re-declare it by hand and the copy would drift.

### Follow React 19's rules

- **Keep render pure:** no side effects, no mutation of props or state, and no `Date.now()`, `Math.random()`, or `typeof window` in render. Timing and browser reads belong in effects or handlers.
- **Derive what props and state determine, during render.** A value copied into state and kept in step by an effect is a bug.
- **Use an effect only to sync with something outside React,** such as a DOM property, a listener, a timer, or a native `<dialog>`, and clean up every effect. `Checkbox` sets `indeterminate`, a property with no attribute, in an effect.
- **Respond to an event in its handler**, never in an effect that watches state, and never call `setState` straight in an effect body.
- **Read the latest props from an effect with `useEffectEvent`,** so the effect doesn't re-run when a callback changes (`useEscapeKey` and `useDismiss` in `lib/dismiss.ts`, `textarea.tsx`).
- **Use `useLayoutEffect` only to measure or register before paint**, such as an anchored panel's position.
- **Read a browser value during render through `useSyncExternalStore`** with a server snapshot, so server and client render the same first frame (`toast.tsx`, `theme-mode-provider.tsx`).
- **Make ids with `useId`,** never a counter or a literal, and derive the rest from it (`${inputId}-error`).
- **Take `ref` as a regular prop; never use `forwardRef`.** When the component needs the element too, merge its ref with the caller's through `useMergedRefs` (`lib/refs.ts`).
- **Read context with `use(Context)` and provide it with `<Context value={…}>`,** never `useContext` or `.Provider`. `use` also reads context after an early return.
- **Reset a component for new data with a `key`,** not an effect. Key a list by a stable id (`column.id`); an index key is only for a fixed placeholder list such as a skeleton's rows.

### Pass the React Compiler test

`packages/registry/tests/react-compiler.test.ts` runs every file in `src/base`, `src/composites`, and `src/lib` through the React Compiler and fails on any function it skips, because an app with the compiler on silently loses memoization for that function.

- **Rewrite the code when it fails; never suppress the rule.** The failure names the line and the reason. A common fix is to give a compound condition a name first, as `input.tsx` does with `isAtLimit`.
- **Don't write `useMemo`, `useCallback`, or `memo` by reflex.** Apps with the compiler memoize for you. Keep one only where an app without the compiler would re-render every context consumer, or where an identity must hold across renders, with a comment saying which (`theme-mode-provider.tsx`, `lib/refs.ts`).

### Write hooks and helpers

- **A hook does one thing,** takes what it acts on as its first parameter and everything optional in a trailing options object (`useDismiss(insideRefs, { open, onDismiss })`), and is named `use<Subject>` (`useDismiss`, `useReturnFocus`). It keeps no module state one caller could leak into another, except a store meant to be shared and read through `useSyncExternalStore` (the toast queue, the Escape layer stack).
- **Return a named object** once a hook returns more than two values.
- **Make a helper pure,** and reuse it instead of writing the logic inline again (`clampNumber` and `formatNumberWithLocale` in `lib/number.ts`).
- **Take the version that handles more cases.** When another package's hook or helper covers cases Adire UI's doesn't, copy its behavior in and name the package in a one-line comment (`lib/number.ts`). Never add it as a dependency, because every dependency installs into every app that adds the item.

## Shape its props and parts

### Pass the native element through

- **Extend the rendered element's own props and spread them onto it:** `interface InputBaseProps extends Omit<ComponentProps<"input">, "size">`. Every attribute, handler, `aria-*`, and `ref` then reaches the element without a new prop.
- **Omit a native prop only when the component replaces it,** such as `onChange` and `defaultValue` on `Tabs`, which reports `onValueChange(value)` instead.
- **Every exported component takes `ref`.** It lands on the element that takes `className`; a component built around a native `<dialog>` puts it there (`PanelAxes` in `modal-dialog.tsx`).
- **Merge `className` last through `cn()`,** so the caller's classes win. Put a guard that must survive the spread after it, as `Button` puts its loading `onClick` after `{...buttonProps}`.

### Handle state controlled and uncontrolled

- **Let every value a user can change work both ways.** Controlled is `value` with `onValueChange`; uncontrolled is `defaultValue` alone. Use `useControllableState` (`lib/state.ts`), which handles both, calls back only when the value changes, and follows a form reset.
- **Name the state for what it is.** A control whose job is one value uses `value`, `defaultValue`, and `onValueChange(value)` (`Tabs`, `Select`, `Slider`). Any other piece of state uses its own name in the same three forms: `open`, `defaultOpen`, and `onOpenChange(open)`; `page` and `onPageChange(page)`.
- **An overlay that renders its own trigger** (`Popover`, `Menu`) supports `defaultOpen` as well as `open`. One the app opens from its own state (`AlertDialog`, `Modal`, `Drawer`) takes `open` and `onOpenChange` alone.
- **Report intent where the app owns the data.** `DataTable`'s `onSortChange` and `onSelectionChange` report what the user asked for; the app sorts and selects, so a server-paged table sorts on the server.

### Own the behavior

- **The component handles open and close, focus in and back, outside press, and Escape.** The caller sets `open` and listens to `onOpenChange`, nothing more.
- **Use the platform's top layer for overlays:** a native `<dialog>` with `showModal()` (`modal-dialog.tsx`) or the `popover` attribute (`popover.tsx`), never a portal or a `z-index` race.
- **Ship a skeleton built on the component's own shell** when it waits on data, so nothing shifts when the data arrives (`DataTableSkeleton`, `PhotoGridSkeleton`).
- **Use `busy` for data on screen being replaced, and `loading` for a control whose own action is running.** `BusyProps` is in `busy-shared.tsx`; a loading `Button` stays focusable and ignores clicks.
- **Take `loading` from the app's form state.** A submit button inside a form Action gets `loading={pending}` from the app's `useFormStatus`, so the component stays usable outside one.

### Submit form values

- **A native control submits itself.** `Input`, `Checkbox`, `Radio`, `Switch`, and `NativeSelect` render the real element, so `name`, `required`, autofill, and form reset work as they do in HTML.
- **A custom control with a `name` submits through a hidden native element.** `Select` renders a hidden `<select>` with `name`, `form`, `required`, and `autoComplete`, and shows the browser's validation message as the field's error. Any form setup, from a plain `<form>` to a form Action reading `FormData`, then gets the value.
- **Every form control goes back to its starting value when its form is reset.** Pass `resetWith`, a ref to an element in the form, to `useControllableState` (`lib/state.ts`), and use `useFormReset` for anything else to put back, such as a draft, an error, or a count. A native checkbox or radio whose `checked` the app holds keeps the app's value instead, through `useCheckedAfterReset`, because the browser would put back the first one without telling React. Give it a `FormsResetToTheStart` or `FormsResetKeepsTheAppsValue` story.

### Compose parts

- **Export parts as separate named exports:** `Card`, `CardHeader`, `CardTitle`, `CardBody`. Never use static properties such as `Card.Header`, which a server component can't reach through a client module.
- **Ship a data-driven wrapper for the common case beside the parts.** `Accordion` takes `items` and renders `AccordionItem`s; an app that needs more uses the parts.
- **Prefer `children` and slot props** (`start`, `end`, `action`, `media`) to render functions. Use a render function only when the caller needs values from inside: `renderItem` and `renderSkeleton` on `CardGrid`.
- **Let a nested Adire UI component keep its own slot,** props and behavior. `DataTable` owns its toolbar, header, rows, footer, and pagination as separable parts, so an app arranges them rather than rebuilding them.
- **Render nothing for a region given nothing:** no empty wrapper, padding, or landmark. `StatePanel` renders its title, description, and actions only when each has content (`state-shared.tsx`).

### Render a link or another element

- **A component that can navigate takes `href` and renders through `Link`,** so a button never wraps an anchor and every link follows the app's router. `linkAs` swaps the router link for one instance (`Button`, `Card`, `Breadcrumbs`).
- **Set the router once with `LinkProvider`** at the app's root; `Link` reads it from context.
- **Take `as` only where the element changes meaning, not behavior:** `Card`'s `as="article"` or `as="li"`. Type it `ElementType`.
- **Take a heading level as `headingLevel`,** a number from 2 to 6 with a named type (`CardHeadingLevel`), because only the app knows the page outline.

### Take every word from a prop

- **Put no hard-coded copy, durations, limits, or links in a component.** Visible text and accessible names come through `*Label` props (`closeLabel`), or a `labels` object for a group, merged over typed English defaults: `{ ...DEFAULT_LABELS, ...labels }` (`photo-grid.tsx`).
- **Write a default label in sentence case,** naming the action and its object: `"Clear search"`, `"Loading rows…"`, with the `…` character for work in progress.

## Style it

- **Style with theme tokens through utilities,** never raw values: roles for color (`bg-surface-raised`, `text-muted`, `border-border`), and the theme's spacing, radius, shadow (`shadow-1` to `shadow-4`) and duration (`duration-fast`) steps. What each token means is the `adire-ui-theme` skill's.
- **Write every class name out in full.** Tailwind CSS compiles only the class names it finds as literal strings, so `` `rounded-${size}` `` produces no CSS. `packages/registry/tests/classes.test.ts` compiles the CSS and fails on a themed class that doesn't exist.
- **Map each axis to classes in a `Record<Axis, string>`,** and write every value's look in it. Leave one empty only when that value adds nothing, never because a stylesheet draws it: name that look as a utility and use it in both (`field-outline`). A map one component uses stays in its file.
- **Never write a look's colors again in a component.** `solid`, `surface`, `soft`, and `outline` come from the tone maps in `scales.ts` (`LABEL_TONE_CLASSES`, `MESSAGE_TONE_CLASSES`, `SURFACE_TONE_CLASSES`), and those are built from one tint, one border, and one text map. A component's own file adds only what's its own, such as Button's hover. A form field is the `neutral` tone: its `soft` fill is `TINT_TONE_CLASSES.neutral`.
- **Search `scales.ts` before writing classes, and share what three components repeat.** Two alike can be chance; the third makes it a pattern, so give it a constant in `scales.ts` with a doc comment and point all three at it: a size table (`TEXT_SMALL_CLASSES`), a part (`FIELD_LABEL`, `TITLE_TEXT`), or a state (`OPTION_DISABLED`). A drawing they repeat goes in a `*-shared.tsx` file, such as `status-icons-shared.tsx`. Plain layout, such as `flex items-center`, isn't a pattern. `packages/registry/tests/shared-classes.test.ts` fails when a component writes out a string or a size table `scales.ts` already has.
- **Take the look from the shared axes:** `variant`, `tone`, `size`, and `radius`, with the words in `scales.ts`. A difference in look is a prop value, never a second component. A component that needs only another's look exports a class getter, as `getButtonClasses` serves `IconButton`.
- **Narrow a ladder rather than writing a second one:** `export type DataTableRadius = Exclude<Radius, "full">` makes the unwanted step a type error.
- **Reuse the shared constants** for focus (`FOCUS_RING`, `FOCUS_RING_INSET`, and `FOCUS_RING_PEER` for a part drawn beside a hidden native input), disabled (`DISABLED`), target size (`TARGET_FLOOR`), panels (`PANEL`, `SCRIM`), and tones. Never write them again by hand.
- **Register every custom theme utility with `cn()`'s merge config** (`extendTailwindMerge` in `lib/cn.ts`), so a custom size such as `text-control` or a custom shadow such as `shadow-cta` merges by its kind. Plain `tailwind-merge` reads an unknown `text-*` as a color and drops the wrong class.
- **Style state through the attributes the component already sets:** `open:`, `disabled:`, `aria-invalid:`, `aria-expanded:`, `aria-selected:`, `peer-checked:`, `group-open:`. The attribute is the one source of truth, so a form library that sets only `aria-invalid` gets the error look. Add a `data-*` attribute only for state no native or ARIA attribute carries.
- **Use the `FORCED_COLORS_*` constants** for what forced colors takes away, such as a panel told apart only by its fill.
- **Use logical classes** (`ps-`, `me-`, `start-`, `border-s`) so layouts mirror in right-to-left; the details are in the `adire-ui-accessibility` skill.
- **Animate `transform`, `opacity`, and colors,** never layout properties, and never `transition-all`.
- **Use an arbitrary value only where no token fits,** with a one-line comment saying why: a custom property the parts read (`[--card-pad:1rem]` in `card.tsx`), a reading measure (`max-w-[46ch]`), a system color under `forced-colors:`.

## Name things

AGENTS.md, Naming holds the decisions; [references/names.md](references/names.md) has each pattern with examples. The rules an agent most often gets wrong:

- **One word means one thing on every component.** `size` is the `SIZES` ladder, `radius` is `RADIUS_STEPS`, `tone` is `TONES`, a passive surface's `variant` is `PASSIVE_VARIANTS`. Before adding a word, find the component that already has the idea and reuse its type.
- **Give every word-set prop a named, exported type and an `UPPER_SNAKE_CASE` constant.** `registry.test.ts` fails on a union of strings written inline on a prop. A component exports its own alias for each shared axis (`ButtonSize = Size`, `CardTone = Tone`), so an app imports every type from the component it uses.
- **Callbacks are `on` plus what happened.** A new value is reported as `on<Thing>Change(thing)`. `onChange` stays only where a native element passes its event through.
- **Booleans are bare words** (`disabled`, `striped`). A prop that shows or hides a part names the change from its default: `showLabel` when the label is hidden by default, `hideClose` when the close button is shown.
- **Status tones mean only their status.** `success`, `warning`, `danger`, and `info` mark a status, and a status also carries an icon or words. Decoration uses `primary`, `secondary`, or `neutral`.
- **Name the root `data-slot="<kebab-case export name>"` and each part `<component>-<part>`,** on the element that takes `className`. `CardHeader` is `card-header` and the tab label in `Tabs` is `tabs-label`. Write each slot as a literal: `slots.test.ts` fails on a slot built from a template, so every name stays searchable. Its `NO_SLOT` list holds the few exports with no element of their own, each with its reason.
- **Use full words.** Never `btn`, `val`, `tmp`, or a bare `data`; `i` is fine in a tight loop. Functions start with a verb (`getButtonClasses`).

## Rename something safely

A renamed prop, type, slot, or file breaks every app that uses it, and the type checker finds only some of the places it appears.

1. Search every place the name appears: `git grep -n <name>` across `packages/registry`, `packages/cli`, `apps/storybook`, and `apps/site/content`.
2. Change the declaration, its default, every read and every caller, and the stories: args, `argTypes`, descriptions, and comments. `registry.test.ts` fails on an `argTypes` entry for a prop that no longer exists.
3. For an inverted boolean (`showX` to `hideX`), flip the default and the logic along with the name.
4. Make the same rename in the Firebase twin in the same commit when the component is `data-table`, `card-grid`, `pagination`, or `paging`, and in `packages/registry/firebase/README.md`.
5. Update the screen-reader test in `apps/storybook/tests/screen-reader/`, the component's docs page, `FEATURES.md`, and AGENTS.md wherever the old name appears.
6. Run `pnpm typecheck`, then `pnpm build` and `pnpm verify`.
7. Add a changeset that says what to rename, old name to new: it's the only notice an upgrading app gets (AGENTS.md, Workflow).

## Check it

- **Run `pnpm --filter adire-ui-registry test`** for the integrity checks: slots, exported types, word sets, the React Compiler, compiled classes, and the manifest.
- **Run `pnpm typecheck` and `pnpm check:quick`** before every commit.
- **Run `pnpm build`, then `pnpm verify`,** and commit the rebuilt `r/` with the change.

Before you finish, answer each as yes or no:

- [ ] It works unchanged in another app, router, and React setup, and has `"use client"` only if it needs it.
- [ ] Every native attribute, `ref`, and `className` reaches the element that carries the `data-slot`.
- [ ] Every value a user can change works controlled and uncontrolled, and every callback is named for what happened.
- [ ] No string, duration, size, or link is hard-coded that a caller might want different.
- [ ] The component owns its animation, focus, and lifecycle, so the caller only sets state.
- [ ] Every class is a full token class, and every shared map lives in `scales.ts`.
- [ ] The Firebase twin carries the same change, when there is one.
