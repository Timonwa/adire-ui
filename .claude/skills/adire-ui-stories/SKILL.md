---
name: adire-ui-stories
description: How Adire UI writes and fixes Storybook stories and tests. Covers the story file's shape, titles, which stories to write and in what order, play tests, the RightToLeft story, screen-reader tests, unit tests, negative checks, checks by hand and the -story registry item. Use when writing or changing a story, a play test, a screen-reader test or a .test.ts, or when a test fails.
---

# Write stories and tests

Use this skill when you write or change a Storybook story, a play test, a screen-reader test or a unit test, or when a test fails.

In Adire UI, every story is also a test. The `storybook` Vitest project renders each story in a real browser, runs its `play` function, and runs Axe on it. A violation fails the run. Every story runs once in each pass in `apps/storybook/.storybook/passes.ts`: light, dark, increased contrast, right-to-left, forced colors, the Compact style, WebKit and Firefox. Write a story only when it shows or proves something, because each one adds a Storybook page and a test in every pass.

`packages/registry/src/base/switch.stories.tsx`, `packages/registry/src/base/button.stories.tsx` and `packages/registry/src/composites/alert-dialog.stories.tsx` are complete examples. The test projects, the commands and the integrity checks are in [references/test-projects.md](references/test-projects.md).

## Set up the story file

- **Put it beside its component, named after it:** `alert-dialog.tsx` and `alert-dialog.stories.tsx`. `packages/registry/tests/stories.test.ts` fails when a component has no story file. `-shared.tsx` files are tested through the components that use them. `theme-mode-script.tsx` and `theme-mode-provider.tsx` render nothing of their own, so each has a `.test.ts` instead.
- **Import from Storybook 10's packages:** `Meta`, `StoryObj` and `composeStories` from `@storybook/react-vite`, and `expect`, `fn`, `userEvent`, `waitFor`, `within`, `fireEvent` and `spyOn` from `storybook/test`. The older `@storybook/react` and `@storybook/test` packages aren't installed.
- **Type the meta with `satisfies`:** write `const meta = { … } satisfies Meta<typeof AlertDialog>;`, then `export default meta;` and `type Story = StoryObj<typeof meta>;`. Type each story `: Story`. `satisfies` checks the args against the component's props, and `StoryObj<typeof meta>` knows which args the meta already sets. `stories.test.ts` checks all four.
- **Put on the meta only what `Default` needs:** `title`, `component`, `argTypes`, the required `args` and the `fn()` spies. An arg on the meta reaches `Default`, so an extra one goes in a variation, such as `WithDescription`, and a later story that needs it spreads that variation's args (`args: { ...WithDescription.args }`). Never repeat a prop's default: the controls table shows it from the code.
- **Give every public prop a control in `argTypes`:** `text`, `boolean`, `number`, `select` or `inline-radio`. A prop with a fixed set of values spreads the exported constant into `options` (`options: [...ALERT_DIALOG_WIDTHS]`), so the control lists every value the type allows. A prop no control can drive, such as `open` on a controlled overlay or a callback, is `control: false`. Give each entry a `description` saying what the prop does, because the MCP server's docs show it (AGENTS.md, Code).
- **Add a `description` only when the prop's name and type don't say enough.** Write a short phrase ("How wide the panel may get"). It replaces the prop's JSDoc in the MCP server's docs (`r/docs/`), and `registry.test.ts` fails when it describes a prop that doesn't exist.
- **Make every callback an `fn()` spy in `args`**, never `argTypes: { onClose: { action: "…" } }`. A spy shows in the Actions panel, and a play test can check whether it was called.
- **Render ladders from the exported constants:** `SIZES`, `TONES`, `RADIUS_STEPS` and `GAPS` from `@/lib/utils/scales`, or the component's own (`ALERT_DIALOG_TONES`). `stories.test.ts` fails on a scale written out by hand, such as `["sm", "md", "lg"]`, because that copy keeps the old steps when the scale changes.

## Title the file

Title a story in base `Base/<Group>/<Name>` and a composite `Composites/<Group>/<Name>`, such as `Composites/Overlay/AlertDialog`. The group is one of Disclosure, Display, Feedback, Forms, Navigation or Overlay. Choose it by how the component behaves, not by how it looks or which app it suits. `stories.test.ts` checks the tier against the file's folder and the group against its `GROUPS` list.

A new group needs the owner's agreement. Add it to `GROUPS` in `packages/registry/tests/stories.test.ts` and to `storySort` in `apps/storybook/.storybook/preview.tsx` in the same change. `storySort` orders the sidebar; inside a file, stories keep the order the file declares them in.

## Choose the stories and their order

Write the stories in this order:

1. **`Default`:** the least code the component needs, so a reader sees what they must write and what it looks like. Pass what the component requires, and a `label` or other name where screen readers need one; nothing else, and plain children. `stories.test.ts` fails when the first story isn't `Default`, and `default-stories.test.ts` fails when it passes more, repeats a prop's default, or hides the component in a demo wrapper.
2. **Variations:** one story for each prop value or state that looks or behaves differently. A ladder of sizes, tones, radii or widths is one story that renders every step (`Sizes`, `Tones`). Then states (`Disabled`, `Confirming`), optional parts (`WithBody`) and real configurations with real-length text.
   One story shows one option, and each sample says which value it is. `Variants` comes first and `Tones` after it, never both in one grid, because a grid of every pair reads as what the component is meant to look like. Put two options in one story only when seeing them together makes a point, and say what it is in the doc comment.
3. **Behavior stories:** each has a `play` function and sets no props, only `fn()` spies or the data the behavior needs, and carries `tags: ["behavior", "!autodocs"]`, which hides it from the sidebar and the docs page while the tests still run it. Name each for the one behavior it proves, such as `FocusStartsOnTheSafeAnswer` or `ClosingSyncsStateAndReturnsFocus`.
4. **`RightToLeft`:** the last story, only for a component where something mirrors. See Check what mirrors.

A story that sets a prop to show that prop is a variation, not a behavior story, even when it also has a `play` function, so it doesn't carry the tag.

Don't write a variation story for these, because the passes or other pages already cover them:

- **Dark mode or increased contrast:** the passes run every story in each, and the toolbar's Mode switch shows dark.
- **A theme or a style:** every story renders in the default theme, the Compact pass covers the smallest density, and the Foundations Styles page compares the styles.
- **Right-to-left:** the `rtl` pass runs every story that way, and a `RightToLeft` story checks what mirrors where something does.
- **A prop combination no app uses**, or a story that only adds to a count.

Name stories in whole words without repeating the kind: `Sizes` and `Small`, not `SmallSize`.

Give every story a `/** … */` doc comment that says what it shows and, where it helps, when to use it. Storybook shows it as the story's description. A `//` comment isn't picked up, and `stories.test.ts` fails on a story without a doc comment.

## Remember that stories become example code

`packages/registry/scripts/example-code.mjs` turns every variation story into the code an app would write, for the MCP server's `get_component`: the args become props, a `render` function becomes a component, and `args`, `play` and `fn()` are taken out. `packages/registry/tests/example-code.test.ts` compiles each one against the components.

- **Write a `render` that reads well as an example.** Keep state only a behavior story needs out of the meta's `render`, or every example carries it.
- **Import what you use.** `React.ComponentProps` works in a story but not in the example; import `ComponentProps`.
- **When that test fails, simplify the story** rather than teach the converter one story's pattern.

## Hold state in controlled and overlay stories

A spy doesn't update the arg it replaces, so a controlled component would never change. Hold the state in a named render function, `render: function Render(args) { … }`, and call both the spy and the setter:

```tsx
onClose={() => {
  args.onClose();
  setOpen(false);
}}
```

An overlay story renders its own trigger, such as `<Button onClick={() => setOpen(true)}>Open dialog</Button>`, so the play test opens it the way a person does. A ladder story for an overlay renders one button per step and opens one step at a time, because a modal dialog owns the top layer (`Sizes` in `alert-dialog.stories.tsx`).

## Write sample text and wrapper markup

- **Take sample text from adire**, the Yoruba indigo-dyed cloth the library is named after: dyers, cloths, patterns, markets ("Publish the “Indigo Wax” palette?", "Night market"). Use everyday words. Never use dyeing jargon, lorem ipsum or a real app's wording.
- **Use African names for people**, from across the continent, such as Adeola Lawal, Gbemi Haruna, Amaka Eze or Dumisani Vilakazi. Never use a famous person's name.
- **Write labels in sentence case with the noun in the action:** "Delete palette", never "OK".
- **Lay out wrapper markup with inline `style`** (`style={{ display: "grid", gap: "0.75rem" }}`) or Tailwind CSS classes. Take any color from a theme variable (`var(--color-accent-strong)`), never a raw value, so the story follows every mode and theme.

## Write play tests

- **Start with `const canvas = within(canvasElement);`** and await every `expect` and `userEvent` call. An unawaited call can finish after the test passes.
- **Find elements the way a person does:** by role and accessible name (`canvas.getByRole("button", { name: "Open dialog" })`), then by label or text. A query by role also checks that the role and name exist.
- **Check what a person would notice:** a spy called or not, focus moved, text shown, a control disabled, or an element gone (`expect(canvas.queryByRole("dialog")).toBeNull()`).
- **Wait for a change with `findBy…` or `waitFor`.** Use a fixed wait only to prove something stays, and wait past the component's own timer. Say so in a comment, as `BackdropIgnoresStrayClicks` in `drawer.stories.tsx` does.
- **Give every interactive component a keyboard story:** reach it with `userEvent.tab()`, press the keys its pattern defines (Enter, Space, arrows, Escape), and check where focus lands, including where it returns on close.
- **Check styles on computed values:** `getComputedStyle(element).borderTopLeftRadius` in `button.stories.tsx`, `.color` in `link.stories.tsx`. Compare against a sibling or a value that must differ, so the check can fail.
- **Don't test a hover style with `userEvent.hover`.** A simulated hover never matches CSS `:hover`, so the test passes without proving anything. Check the class instead, as `tabs.stories.tsx` does.
- **Don't press Escape to close a modal `<dialog>`.** A simulated key press doesn't trigger the browser's close request. Call `dialog.close()`, then `fireEvent(dialog, new Event("close"))`, then check state and focus, as `ClosingSyncsStateAndReturnsFocus` in `alert-dialog.stories.tsx` does. Check real key presses by hand and say so in the doc comment.
- **To prove the page behind an overlay is inert**, click it with `userEvent.click(trigger, { pointerEventsCheck: 0 })` and check that nothing changed.
- **Stub a browser API with `spyOn` in the story's `beforeEach`**, and return the restore function so Storybook runs it after the story (`DangerScrollsIntoView` in `alert.stories.tsx`).
- **Make each check hold in every pass.** Where one can't hold by design, check what does hold there and say why in a comment. `OnAndOffReadApart` in `switch.stories.tsx` checks the thumb's position in every pass and the fill colors outside forced colors. A position check reads `document.documentElement.dir` so it holds in the `rtl` pass.
- **Fix the component when Axe fails.** `preview.tsx` sets `a11y: { test: "error" }` and runs the WCAG 2.2 A and AA rules plus best practices. Never turn a rule off, set `test: "todo"` or `"off"`, or tag a story to skip it. `passes.ts` turns off `color-contrast` only in the forced-colors pass, where Axe can't read the forced colors.

## Check what mirrors

A component where something mirrors, such as start and end parts, arrow keys, a slider or an overlay placed at the start or end, ends its story file with a `RightToLeft` story, with `globals: { dir: "rtl" }`, the `behavior` tag and a one-sentence doc comment. It proves what mirrors:

- Compare positions with `getBoundingClientRect()`. In `switch.stories.tsx`, the thumb sits right of the track's middle when off; in `alert-dialog.stories.tsx`, the close button sits at the panel's left.
- Press the horizontal arrow keys where the pattern reverses them.

A component with nothing that mirrors goes on the `NOTHING_MIRRORS` list in `packages/registry/tests/stories.test.ts` and has no `RightToLeft` story; the `rtl` pass still runs its stories.

## Write the screen-reader test

Every story file has a screen-reader test at `apps/storybook/tests/screen-reader/<component>.test.tsx`; `apps/storybook/tests/screen-reader-coverage.test.ts` fails when one is missing. These tests live outside the story files because story files ship to apps. Copy `switch.test.tsx`:

1. Import the stories (`import * as stories from "@/ui/base/switch.stories";`) and get them with `composeStories(stories)`.
2. Render a story with `render` from `./render`, and start the virtual screen reader on the container: `await virtual.start({ container: await render(<Default />) })`.
3. Check what it says with `virtual.lastSpokenPhrase()`: role, name, state, description and value, such as `"switch, New palette alerts, not checked"`.
4. In `afterEach`, call `virtual.stop()` and `cleanup()`.

Guidepup's virtual screen reader reads attributes, so it hears a story as it first renders. Leave state that changes later through a DOM property, such as a checkbox's `checked`, to the play tests.

## Make every test able to fail

A test that can't fail proves nothing. For every behavior test:

- **Check the absence as well as the presence:** the close button is gone, the spy was `not.toHaveBeenCalled()`, the dialog is still open after Escape when it must be answered.
- **Break the code before you call the test done:** remove the fix or flip the condition, watch the test fail, then restore the code. Rewrite a test that stays green.
- **Never delete, skip or loosen a failing check to get a pass.** A failing test means the component is wrong until you show otherwise. When the test itself is wrong, change it on purpose and say why in the commit.

## Check by hand

Automatic checks and checks by hand run together; neither replaces the other. Before a component change is done:

- **Look at the screenshots** of every story in the forced-colors, right-to-left, dark, increased-contrast and Compact passes, with the gallery script. Axe can't judge forced colors, and no test sees a layout that looks wrong.
- **Listen with a real screen reader** through the screen-reader script, VoiceOver on a Mac or NVDA on Windows.
- **Press the real keys** a test can't simulate, such as Escape on a `<dialog>`, and record that in the story's doc comment.

The commands are in [references/test-projects.md](references/test-projects.md).

## Write unit tests

Give logic outside rendering a `.test.ts` beside its file: `avatar.test.ts` for `getInitialsFromName`, `list-controls.test.ts` for `useListControls`, `packages/registry/src/lib/number.test.ts`. Cover the success path, each edge (empty input, a surrogate pair, a locale) and each refusal.

- **They run in Chromium** in the `unit` project. A test that imports a new `@/lib/utils/<file>` needs that alias wherever the existing ones are mapped; search for `@/lib/utils/refs` to find each place.
- **Render a hook with the small `renderHook`** in `list-controls.test.ts`, built on React 19's `act` and `createRoot`. No testing library is installed. Unmount in `afterEach`.
- **Control time** with `vi.useFakeTimers()` and `vi.advanceTimersByTime(…)`, and call `vi.useRealTimers()` in `afterEach`, so no test depends on the clock or on another test.
- **Don't mock modules.** The code under test and everything it imports run for real; pass fakes such as `vi.fn()` in as arguments.

## Ship the story

A component's story ships as its own optional registry item, `<name>-story`, in the same change as the component. `pnpm build` writes it: `scripts/sync-manifest.mjs` writes every field of each component's `-story` item, its title, description and `registryDependencies` included, and adds one after any component whose story file has none. Don't write or edit one by hand: the next build overwrites it.

- **Change a Firebase twin's story with the regular one,** in the same commit (AGENTS.md, Firebase twins). The twins' `-story` items are in `packages/registry/firebase/registry.json`, written the same way.

## When a test fails

1. Read which project and pass failed. A failure in the `storybook` project names the pass when it came from `pnpm test:passes`.
2. Rerun the one story file in that pass (the command is in [references/test-projects.md](references/test-projects.md)), or open the story in Storybook with the toolbar set to match.
3. Fix the component, not the test, unless the test checks the wrong thing. An integrity check in `packages/registry/tests/` points at the file to fix; change the check only when the owner changes the convention.
4. After a change to CSS, a style or a theme, run `pnpm build` before the tests, so the theme variables and `r/` are current.
