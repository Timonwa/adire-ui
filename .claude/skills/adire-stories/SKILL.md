---
name: adire-stories
description: How Adire writes Storybook stories and tests. The CSF3 shape, titles, story order and the Accessibility divider, play tests and what they assert, unit tests beside logic, the tests/ integrity suite, the -story registry item, and which Vitest project runs what. Use when writing or changing a story, a play test, a .test.ts or a check in tests/, or when a test fails.
---

# Stories and tests

In Adire a story is two things: the page that shows a component in each state that matters, and that component's test. The `storybook` Vitest project renders every story in headless Chromium, runs its `play` function, and fails on any Axe violation. So a story earns its place by showing or proving something; one written to fill a list is noise in both. AGENTS.md, Testing & Stories, has the summary; this is the detail. `registry/base/button.stories.tsx` and `registry/components/dialog.stories.tsx` are complete examples.

## The file

- Beside its component, named like it: `dialog.tsx` and `dialog.stories.tsx`. Every component except `-shared` files and `theme-script.tsx` has one (`tests/stories.test.ts`).
- Types and the framework come from `@storybook/react-vite`; spies and test helpers from `storybook/test`. Never `@storybook/react` or `@storybook/test`.
- The meta is `const meta = { … } satisfies Meta<typeof X>`, then `export default meta;` and `type Story = StoryObj<typeof meta>;`. Every story is typed `: Story`. `satisfies` keeps the args type-checked against the component; `: Meta` loses that.
- The meta has `title`, `component`, shared `args` and `argTypes`. Shared args live on the meta, so each story holds only what differs.
- Every callback arg is an `fn()` spy, never `argTypes: { onX: { action: "…" } }`. Spies log in the Actions panel and can be asserted in `play`.
- Every public prop has a working control. A word-set prop is a `select` or `inline-radio` whose `options` spread the exported constant (`options: [...DIALOG_WIDTHS]`); a prop no control can drive is `control: false`. Add a `description` only when the name doesn't say enough.
- Ladders come from `registry/lib/scales.ts`: `SIZES`, `TONES`, `RADIUS_STEPS`, `GAPS`. A story that writes `["sm", "md", "lg"]` by hand fails `tests/stories.test.ts`, because it would keep showing the old steps after the scale changes.

## Titles

`Base/<Group>/<Name>` for `registry/base/`, `Components/<Group>/<Name>` for `registry/components/`. The group is one of Disclosure, Display, Feedback, Forms, Navigation, Overlay, chosen by behavior, never by shape or product domain. A new group is a decision: add it to `GROUPS` in `tests/stories.test.ts` and to `storySort` in `.storybook/preview.tsx` together. The sidebar order comes from `storySort`, and within a file stories keep the order the file declares them.

## Which stories, in what order

1. `Default`, always first: the component as most screens use it.
2. Variations, one story per prop value or state that looks or behaves differently: sizes, tones, radii, widths (rendered from the ladder, not one story per step), disabled, busy, empty, error, optional parts (`WithBody`), and real configurations with real-length copy.
3. The Accessibility divider, copied as is from an existing story file (it opens `/* ── Accessibility ───`).
4. Behavior stories: a `play` function and no prop of their own, only spies or the data the behavior needs. Named for the one behavior they prove (`FocusStartsOnTheSafeAnswer`, `ClosingSyncsStateAndReturnsFocus`).

The rule that sorts the two halves: a story that sets a prop to show that prop is a variation and goes above the divider, even when it also has a `play`. `tests/stories.test.ts` fails a prop-less `play` story above the divider.

Not a story: dark mode or high contrast (the toolbar's `mode` global shows every story in each), a theme or a style (every story renders in the default theme, and the Foundations Styles page compares the styles), right-to-left, a prop combination nothing uses, or a story that only raises a count. Story names are whole words without the kind repeated: `Sizes`, `Small`, never `SmallSize`.

Every story has a `/** … */` doc comment saying what it shows and, where it matters, when to reach for it. Autodocs shows it as the description; a `//` comment isn't picked up, and a story without one fails `tests/stories.test.ts`.

## Controlled and overlay components

A spy never updates the arg it replaces, so a controlled component would freeze. Hold the state in a `render: function Render(args) { … }` wrapper and call the spy as well as the setter, as `dialog.stories.tsx` does:

```tsx
onClose={() => {
  args.onClose();
  setOpen(false);
}}
```

An overlay story renders its own trigger (`<Button onClick={() => setOpen(true)}>Open dialog</Button>`) so the play test opens it the way a person would. A ladder story for an overlay opens one step at a time, since a dialog owns the top layer.

## Copy

Story copy is set in the world of adire cloth: dyers, indigo, patterns, palettes, markets ("Publish the “Indigo Wax” palette?"). Never the wording of an app that uses Adire, never lorem ipsum. Sentence case, and the noun in the action ("Delete palette", never "OK"). Wrapper markup in a story uses Adire's own components and token classes, never raw values.

## Play tests

- Start with `const canvas = within(canvasElement);` and use `userEvent`, `expect`, `waitFor` and `within` imported from `storybook/test`. Every `expect` and `userEvent` call is awaited.
- Query the way a person finds things: by role and accessible name (`canvas.getByRole("button", { name: "Open dialog" })`), label or text. Assert what a person would notice: a spy called or not, focus moved, text appeared, a control disabled, something gone (`queryByRole(…)` is `null`).
- Use `findBy…` or `waitFor` for anything that appears after an effect or a transition; never a fixed delay.
- Every interactive component has a keyboard story: reach it with `userEvent.tab()`, operate it with the keys its pattern defines (Enter, Space, arrows, Escape), and assert where focus lands, including where it returns on close.
- A style claim is asserted on computed style where it can be: `getComputedStyle(element).borderTopLeftRadius` (`button.stories.tsx`), `.color` (`link.stories.tsx`). Compare against a sibling or a value that must differ, so the check means something.
- A synthetic hover never triggers CSS `:hover`, so a hover `play` that passes proves nothing. Assert a hover style on the class name (`hover:bg-accent-strong`) or a computed style instead.
- A simulated Escape doesn't fire a native `<dialog>`'s cancel. Close it the way the platform would and fire the event, as `ClosingSyncsStateAndReturnsFocus` in `dialog.stories.tsx` does: `dialog.close()` then `fireEvent(dialog, new Event("close"))`, then assert state and focus. Say in the doc comment that real key input was checked by hand.
- To click something an overlay covers on purpose (proving the page behind is inert), pass `{ pointerEventsCheck: 0 }` and assert nothing changed.
- Axe runs on every story at error level (`a11y: { test: "error" }` in `.storybook/preview.tsx`). Fix the component; never turn a rule off or mark a story `todo`.

## Negative checks

A test that can't fail proves nothing. For every behavior test:

- Assert the absence as well as the presence: the confirm button is gone, the spy was `not.toHaveBeenCalled()`, the dialog is still visible after Escape when it must be answered.
- Before you call it done, break the code it guards (remove the fix, flip the condition) and watch the test go red, then restore it. A test that stays green is rewritten until it doesn't.
- Never delete, skip or loosen a failing assertion to get green. A red test means the component is wrong until shown otherwise; if the test itself is wrong, change it on purpose and say why in the commit.

## Unit tests

Logic outside rendering (a pure function, a hook, a formatter) gets a `.test.ts` beside its file: `avatar.test.ts` for `getInitialsFromName`, `list-controls-shared.test.ts` for `useListControls`, `registry/lib/number.test.ts`. Cover the success path, each edge (empty input, a surrogate pair, a locale) and each refusal.

- They run in the `unit` project, in Chromium, with the registry aliases from `vitest.config.ts`. A new `@/lib/utils/<file>` import needs its alias added there.
- No testing library is installed. A hook is rendered with the small `renderHook` in `list-controls-shared.test.ts` (React 19's `act` and `createRoot`), unmounted in `afterEach`.
- Time comes from `vi.useFakeTimers()` and `vi.advanceTimersByTime(…)`, and `afterEach` restores real timers, so no test depends on the clock or on another test's leftovers.
- Mock nothing in the registry; the code under test and everything it imports run for real.

## The tests/ integrity suite

Node-only checks over the repo itself, in the `integrity` project. When one fails, fix the code it points at; widen a check only when the convention itself changed.

| File                                                           | Checks                                                                                                                                                                                                                                          |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stories.test.ts`                                              | every component has a story; the meta shape; title tier and group; `Default` first; a doc comment on each story; no hand-written ladder; behavior stories below the divider                                                                     |
| `registry.test.ts`                                             | manifests and the tree agree; dependencies resolve both ways; `r/` matches the source; stylesheet and theme items; every used type exported and every word set named; the Firebase registry stays separate; `base/` never imports `components/` |
| `slots.test.ts`                                                | every exported component carries `data-slot="<kebab-name>"`; the `NO_SLOT` exceptions still exist; no slot built from a template                                                                                                                |
| `classes.test.ts`                                              | every themed class a component uses exists in compiled CSS; the token contract matches the theme                                                                                                                                                |
| `react-compiler.test.ts`                                       | every component, hook and lib file compiles under the React Compiler with no skip                                                                                                                                                               |
| `themes.test.ts`, `tokens.test.ts`, `storybook-themes.test.ts` | theme files, the generated tokens and the Storybook style scopes (see the `adire-theme` skill)                                                                                                                                                  |

## The -story registry item

A component's story ships as its own optional item, `<name>-story` (`registry:item`), in the same change as the component, copied from an existing pair (see the `adire-component` skill). Its `registryDependencies` list every `@adire/…` item the story file imports, the component included (`dialog-story` lists `@adire/button` and `@adire/dialog`), and nothing else; `registry.test.ts` checks both directions. A Firebase twin's story changes with the regular one (AGENTS.md, Data Store).

## Running them

| Project     | Runs                                             | Environment |
| ----------- | ------------------------------------------------ | ----------- |
| `storybook` | `registry/**/*.stories.tsx`, with `play` and Axe | Chromium    |
| `unit`      | `registry/**/*.test.ts`                          | Chromium    |
| `cli`       | `cli/src/**/*.test.ts`                           | Node        |
| `integrity` | `tests/**/*.test.ts`                             | Node        |

`pnpm test` runs all four; run one with `pnpm exec vitest run --project <name>`. After editing CSS, `pnpm build` first so the theme variables regenerate; `pnpm test` and `pnpm storybook` regenerate the Storybook style scopes themselves. Coverage (`pnpm test:coverage`) has thresholds in `vitest.config.ts` that only ever rise; never lower them to pass, and never write a test only to raise the number.
