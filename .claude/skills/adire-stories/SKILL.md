---
name: adire-stories
description: How Adire writes Storybook stories and tests. The story file's shape, titles, which stories to write and in what order, play tests, screen-reader tests, unit tests, negative checks and the -story registry item. Use when writing or changing a story, a play test or a .test.ts, or when a test fails.
---

# Write stories and tests

Use this skill when you write or change a story, a play test or a unit test, or when a test fails.

In Adire, a story is two things at once: the Storybook page that shows a component in a state that matters, and a test of that component. The `storybook` test project renders every story in a real browser, runs its `play` function, and fails on any Axe accessibility violation. So write a story only when it shows or proves something; a story written to fill a list adds noise to both the page and the tests.

`packages/registry/src/base/button.stories.tsx` and `packages/registry/src/components/dialog.stories.tsx` are complete examples. Where each test runs, how to run it, and what the integrity checks look at are in [references/test-projects.md](references/test-projects.md).

## Set up the file

- **Name it after its component, beside it:** `dialog.tsx` and `dialog.stories.tsx`. Every component except `-shared` files has one, and `packages/registry/tests/stories.test.ts` checks it. `theme-script.tsx` and `theme-mode-provider.tsx` render nothing of their own, so each has a `.test.ts` instead.
- **Import from the right packages:** types and the framework from `@storybook/react-vite`, spies and test helpers from `storybook/test`. Never `@storybook/react` or `@storybook/test`.
- **Type the meta with `satisfies`:** `const meta = { … } satisfies Meta<typeof X>`, then `export default meta;` and `type Story = StoryObj<typeof meta>;`, and type every story `: Story`. `satisfies` checks the args against the component's props; `: Meta` loses that.
- **Put what every story shares on the meta:** `title`, `component`, shared `args` and `argTypes`. Each story then holds only what differs.
- **Describe each prop in `argTypes`** with a short phrase starting with a verb or noun ("Renders an anchor instead of a button"). Add a `description` only when the prop's name doesn't say enough. The description is also the prop's description in the MCP server's docs (`r/docs/`), and `registry.test.ts` fails on an `argTypes` entry that names no prop.
- **Make every callback an `fn()` spy**, never `argTypes: { onX: { action: "…" } }`. A spy logs in the Actions panel and can be checked in `play`.
- **Give every public prop a working control.** A prop with a fixed set of words is a `select` or `inline-radio` whose `options` spread the exported constant (`options: [...DIALOG_WIDTHS]`). A prop no control can drive is `control: false`.
- **Draw ladders from `scales.ts`:** `SIZES`, `TONES`, `RADIUS_STEPS`, `GAPS` in `packages/registry/src/lib/scales.ts`. Writing `["sm", "md", "lg"]` by hand fails `stories.test.ts`, because the story would keep showing old steps after the scale changes.

## Title it

Base components are titled `Base/<Group>/<Name>`, and components `Components/<Group>/<Name>`. The group is one of Disclosure, Display, Feedback, Forms, Navigation or Overlay, chosen by how the component behaves, never by its shape or the kind of app it suits.

Adding a group is a decision: add it to `GROUPS` in `packages/registry/tests/stories.test.ts` and to `storySort` in `apps/storybook/.storybook/preview.tsx` together. The sidebar's order comes from `storySort`; within a file, stories keep the order the file declares them in.

## Choose the stories and their order

1. **`Default`, always first:** the component as most screens use it.
2. **Variations:** one story per prop value or state that looks or behaves differently. Sizes, tones, radii and widths are each one story that renders the whole ladder. Then disabled, busy, empty, error, optional parts (`WithBody`), and real configurations with real-length text.
3. **The Accessibility divider:** a comment copied as is from an existing story file, starting `/* ── Accessibility ───`.
4. **Behavior stories:** a `play` function and no props of their own, only spies or the data the behavior needs. Each is named for the one behavior it proves (`FocusStartsOnTheSafeAnswer`, `ClosingSyncsStateAndReturnsFocus`).
5. **`RightToLeft`, always last:** see Prove what mirrors.

A story that sets a prop to show that prop is a variation and goes above the divider, even when it also has a `play`. `stories.test.ts` fails a story with a `play` and no props above the divider.

Don't write a variation story for:

- **dark mode or high contrast:** the toolbar's `mode` setting shows every story in each;
- **a theme or a style:** every story renders in the default theme, and the Foundations Styles page compares the styles;
- **right-to-left:** the right-to-left pass runs every story that way, and the one `RightToLeft` story checks what mirrors;
- **a prop combination nothing uses**, or a story that only adds to a count.

Name stories in whole words, without repeating the kind: `Sizes`, `Small`, never `SmallSize`.

Give every story a `/** … */` doc comment saying what it shows and, where it matters, when to use it. Storybook shows it as the story's description; a `//` comment isn't picked up, and a story without one fails `stories.test.ts`.

## Hold state for controlled and overlay components

A spy never updates the arg it replaces, so a controlled component would freeze. Hold the state in a `render: function Render(args) { … }` wrapper, and call the spy as well as the setter, as `dialog.stories.tsx` does:

```tsx
onClose={() => {
  args.onClose();
  setOpen(false);
}}
```

An overlay story renders its own trigger (`<Button onClick={() => setOpen(true)}>Open dialog</Button>`), so the play test opens it the way a person would. A ladder story for an overlay opens one step at a time, because a dialog takes the whole top layer.

## Write the story's text

- **Use sample text from adire**, the Yoruba indigo-dyed cloth the library is named after: dyers, cloths, patterns, colors, markets ("Publish the “Indigo Wax” palette?"). Use everyday words, never dyeing jargon, never lorem ipsum, and never the wording of a real app.
- **Sentence case, with the noun in the action:** "Delete palette", never "OK".
- **Build wrapper markup from Adire's own components and token classes**, never raw values.

## Write play tests

- **Start with `const canvas = within(canvasElement);`**, and import `userEvent`, `expect`, `waitFor` and `within` from `storybook/test`. Await every `expect` and `userEvent` call.
- **Find things the way a person does:** by role and accessible name (`canvas.getByRole("button", { name: "Open dialog" })`), by label or by text.
- **Check what a person would notice:** a spy called or not, focus moved, text appeared, a control disabled, something gone (`queryByRole(…)` is `null`).
- **Wait with `findBy…` or `waitFor`** for anything that appears after an effect or a transition. Never wait a fixed time.
- **Give every interactive component a keyboard story:** reach it with `userEvent.tab()`, use the keys its pattern defines (Enter, Space, arrows, Escape), and check where focus lands, including where it returns on close.
- **Check styles on the computed value** where you can: `getComputedStyle(element).borderTopLeftRadius` (`button.stories.tsx`), `.color` (`link.stories.tsx`). Compare against a sibling or a value that must differ, so the check means something.
- **Don't test hover with a simulated hover.** It never triggers CSS `:hover`, so the test passes without proving anything. Check the hover class (`hover:bg-accent-strong`) or a computed style instead.
- **Don't press Escape to close a `<dialog>` in a test.** A simulated Escape doesn't fire its `cancel` event. Close it the way the browser would and fire the event, as `ClosingSyncsStateAndReturnsFocus` in `dialog.stories.tsx` does: `dialog.close()`, then `fireEvent(dialog, new Event("close"))`, then check state and focus. Say in the doc comment that real key presses were checked by hand.
- **To click something an overlay covers on purpose**, to prove the page behind it is inert, pass `{ pointerEventsCheck: 0 }` and check that nothing changed.
- **Fix the component when Axe fails.** Axe runs on every story at error level (`a11y: { test: "error" }` in `apps/storybook/.storybook/preview.tsx`), in every pass in `.storybook/passes.ts`. Never turn a rule off or mark a story `todo`.
- **Make each check hold in every pass.** A play test runs in every pass. Where a check can't hold in one by design, such as forced colors replacing the author's colors, check what holds there instead and say why in a comment. `OnAndOffReadApart` in `switch.stories.tsx` checks the thumb's place and size in every pass, and the fill colors outside forced colors. A story about one mode fixes it with `globals` (`globals: { style: "default" }`).

## Prove what mirrors

`RightToLeft` is the last story in every file, below the divider, with `globals: { dir: "rtl" }` and a one-sentence doc comment. It proves what mirrors:

- compare the parts' positions with `getBoundingClientRect()`, such as a switch's thumb sitting right of the track's middle when off, or an `end` icon sitting at the left;
- press the horizontal arrow keys where the pattern reverses them.

A component with nothing direction-specific checks that its text starts at the right. `RightToLeft` in `switch.stories.tsx` is the example, and `stories.test.ts` checks every file has one.

## Write a screen-reader test

Every story file has one, at `apps/storybook/tests/screen-reader/<component>.test.tsx`. It renders the file's stories with `composeStories` and the small `render` in `render.tsx`, starts Guidepup's virtual screen reader on the container, and checks what it says: role, name, state, description, value (`switch.test.tsx`).

It reads attributes, so it reads a story as it first renders. A state that changes later through a DOM property, such as a checkbox's `checked`, stays with the play tests. `apps/storybook/tests/screen-reader-coverage.test.ts` checks every story file has one. These tests live outside the story files because story files ship to apps.

## Make every test able to fail

A test that can't fail proves nothing. For every behavior test:

- **Check the absence as well as the presence:** the confirm button is gone, the spy was `not.toHaveBeenCalled()`, the dialog is still open after Escape when it must be answered.
- **Break the code it guards before you call it done:** remove the fix or flip the condition, watch the test go red, then restore it. A test that stays green gets rewritten until it doesn't.
- **Never delete, skip or loosen a failing check to get green.** A red test means the component is wrong until shown otherwise. If the test itself is wrong, change it on purpose and say why in the commit.

## Write unit tests

Logic outside rendering, such as a pure function, a hook or a formatter, gets a `.test.ts` beside its file: `avatar.test.ts` for `getInitialsFromName`, `list-controls-shared.test.ts` for `useListControls`, `packages/registry/src/lib/number.test.ts`. Cover the success path, each edge (empty input, a surrogate pair, a locale) and each refusal.

- **They run in Chromium,** in the `unit` project, with the registry's import paths from `apps/storybook/vitest.config.ts`. A new `@/lib/utils/<file>` import needs its path there, in `apps/storybook/.storybook/main.ts` and in `packages/typescript-config/registry.json`.
- **No testing library is installed.** Render a hook with the small `renderHook` in `list-controls-shared.test.ts`, built on React 19's `act` and `createRoot`, and unmount it in `afterEach`.
- **Control time** with `vi.useFakeTimers()` and `vi.advanceTimersByTime(…)`, and restore real timers in `afterEach`, so no test depends on the clock or on another test.
- **Mock nothing in the registry:** the code under test and everything it imports run for real.

## Ship the story

A component's story ships as its own optional registry item, `<name>-story` (`registry:item`), in the same change as the component, copied from an existing pair (see `adire-react`'s component checklist).

- Its `registryDependencies` list every `@adire/…` item the story file imports, the component included, and nothing else. `dialog-story` lists `@adire/button` and `@adire/dialog`, and `registry.test.ts` checks both directions.
- A Firebase twin's story changes with the regular one (AGENTS.md, Firebase twins).
