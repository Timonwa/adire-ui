---
name: adire-ui-stories
description: How Adire UI writes and fixes Storybook stories and tests. Covers the story file's shape, titles, which stories to write and in what order, when a test is worth writing and when it isn't, play tests, the RightToLeft story, screen-reader tests, unit tests, negative checks, checks by hand, and the -story registry item. Use when writing or changing a story, a play test, a screen-reader test, or a .test.ts, or when a test fails.
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Write stories and tests

Use this skill when you write or change a Storybook story, a play test, a screen-reader test, or a unit test, or when a test fails.

In Adire UI, every story is also a test. The `storybook` Vitest project renders each story in a real browser and runs Axe on it, and runs the `play` function of a behavior story. A violation fails the run. Every story runs once in each pass in `apps/storybook/.storybook/passes.ts`: light, dark, increased contrast, right-to-left, forced colors, the Compact style, WebKit, and Firefox. Write a story only when it shows something, and a test only when it would catch a break nobody would see, because each one runs in every pass.

`packages/registry/src/base/switch.stories.tsx`, `packages/registry/src/base/button.stories.tsx`, and `packages/registry/src/composites/alert-dialog.stories.tsx` are complete examples. The test projects, the commands, and the integrity checks are in [references/test-projects.md](references/test-projects.md).

## Set up the story file

- **Put it beside its component, named after it:** `alert-dialog.tsx` and `alert-dialog.stories.tsx`. `packages/registry/tests/stories.test.ts` fails when a component has no story file. `-shared.tsx` files are tested through the components that use them. `theme-mode-script.tsx` and `theme-mode-provider.tsx` render nothing of their own, so each has a `.test.ts` instead.
- **Import from Storybook 10's packages:** `Meta`, `StoryObj`, and `composeStories` from `@storybook/react-vite`, and `expect`, `fn`, `userEvent`, `waitFor`, `within`, `fireEvent`, and `spyOn` from `storybook/test`. The older `@storybook/react` and `@storybook/test` packages aren't installed.
- **Type the meta with `satisfies`:** write `const meta = { … } satisfies Meta<typeof AlertDialog>;`, then `export default meta;` and `type Story = StoryObj<typeof meta>;`. Type each story `: Story`. `satisfies` checks the args against the component's props, and `StoryObj<typeof meta>` knows which args the meta already sets. `stories.test.ts` checks all four.
- **Put on the meta only what `Default` needs:** `title`, `component`, `argTypes`, the required `args`, and the `fn()` spies. An arg on the meta reaches `Default`, so an extra one goes in a variation, such as `WithDescription`, and a later story that needs it spreads that variation's args (`args: { ...WithDescription.args }`). Never repeat a prop's default: the controls table shows it from the code.
- **Give every public prop a control in `argTypes`:** `text`, `boolean`, `number`, `select`, or `inline-radio`. A prop with a fixed set of values spreads the exported constant into `options` (`options: [...ALERT_DIALOG_WIDTHS]`), so the control lists every value the type allows. A prop no control can drive, such as `open` on a controlled overlay or a callback, is `control: false`. Give each entry a `description` saying what the prop does, because the MCP server's docs show it (AGENTS.md, Code).
- **Add a `description` only when the prop's name and type don't say enough.** Write a short phrase ("How wide the panel may get"). It replaces the prop's JSDoc in the MCP server's docs (`r/docs/`), and `registry.test.ts` fails when it describes a prop that doesn't exist.
- **Make every callback an `fn()` spy in `args`**, never `argTypes: { onClose: { action: "…" } }`. A spy shows in the Actions panel, and a play test can check whether it was called.
- **Render ladders from the exported constants:** `SIZES`, `TONES`, `RADIUS_STEPS`, and `GAPS` from `@/lib/utils/scales`, or the component's own (`ALERT_DIALOG_TONES`). `stories.test.ts` fails on a scale written out by hand, such as `["sm", "md", "lg"]`, because that copy keeps the old steps when the scale changes.

## Title the file

Title a story in base `Base/<Group>/<Name>` and a composite `Composites/<Group>/<Name>`, such as `Composites/Overlay/AlertDialog`. The group is one of Disclosure, Display, Feedback, Forms, Navigation, or Overlay. Choose it by how the component behaves, not by how it looks or which app it suits. `stories.test.ts` checks the tier against the file's folder and the group against its `GROUPS` list.

Agree a new group with a maintainer first. Then add it to `GROUPS` in `packages/registry/tests/stories.test.ts` and to `storySort` in `apps/storybook/.storybook/preview.tsx` in the same change. `storySort` orders the sidebar; inside a file, stories keep the order the file declares them in.

## Choose the stories and their order

A story is one component in one state, for a developer or designer to look at, change through the Controls panel, and decide from. It isn't a documentation page: how an app uses the component, such as paging on a server, belongs on its docs page. Add a story only for a state worth opening directly, or for something Controls can't show.

Every component's stories come in this order, using only the lines that apply to it:

1. **`Default`:** the least code the component needs, with every control working. Pass what the component requires, and a `label` or other name where screen readers need one; nothing else, and plain children. `stories.test.ts` fails when the first story isn't `Default`, and `default-stories.test.ts` fails when it passes more, repeats a prop's default, or hides the component in a demo wrapper.
2. **`Variants`:** how it looks.
3. **`Tones`:** its color.
4. **`Sizes`:** chosen each time an app uses it.
5. **`Radii`:** after size, because the theme usually sets it.
6. **How it starts:** `Preselected` with a value chosen, or `OpenAtFirst`.
7. **Its other options**, such as `Elevations`, `Widths`, `Multiple`, `AsLink`, or an optional part (`WithFooter`).
8. **Its states, together, in this order:** required, error, loading, busy, empty, read-only, one part disabled, all of it disabled.
9. **What it can do**, such as sorting or selecting rows, where Controls can't show it.
10. **`CustomClasses`:** `className`, and any other class prop, in use. Change the component itself, with a short line of classes that does one or two things, such as a violet circle on a Radio: never only a panel around it, and never a whole redesign, since an app that wants one edits the file. Where the component's parts are inside, reach them with a selector on their `data-slot` (`**:data-[slot=stat-value]:text-5xl`). Write classes used twice in the story once, in a constant. It has to differ from the default at a glance, in light and dark. Use a gradient (violet to fuchsia) rather than a plain color, which reads as one more `tone`, and never show only what a prop or ordinary setup gives, such as a radius or a height. For a group that holds other components, such as ButtonGroup or CardGrid, style the group itself and leave what's inside alone. Style every part the reader sees together: a panel that opens takes the look along with its trigger. Keep the content the same as in `Default`.

Build every story from the component's default look. Where that look draws no edge, such as `ghost` or `plain`, `Sizes` and `Radii` pass `variant="outline"`, because a size or a corner can't be seen without one.

One story shows one option, with every value side by side and labeled. Fill a component that holds content with a real example, such as a whole card or a full message: the value's name alone makes a card look like a button. `Default` stays the least code. Every boolean that changes the look gets its own story, showing it off and on, and stays off in the others. Never put two options in one grid, such as every variant in every tone, because it reads as what the component is meant to look like. Put two together only when seeing them together makes a point, and say what it is in the doc comment.

Use the same name for the same thing on every component. `stories.test.ts` checks the order of the names every component shares. A story to look at never has a `play` function, not even one that only checks: Storybook runs it in front of whoever opens the story, so the component would click, type, or open by itself. `stories.test.ts` fails on one. Show the component as it starts, closed and with its first option chosen, and prove what it does in a hidden test.

Don't write a story for these, because the passes or other pages already cover them:

- **Dark mode or increased contrast:** the passes run every story in each, and the toolbar's Mode switch shows dark.
- **A theme or a style:** every story renders in the default theme, the Compact pass covers the smallest density, and the Foundations Styles page compares the styles.
- **Right-to-left:** the `rtl` pass runs every story that way, and a `RightToLeft` story checks what mirrors where something does.
- **A prop combination no app uses**, or a story that only adds to a count.

Name stories in whole words without repeating the kind: `Sizes` and `Small`, not `SmallSize`.

Give every story a `/** … */` doc comment that says what it shows and, where it helps, when to use it. Storybook shows it as the story's description. A `//` comment isn't picked up, and `stories.test.ts` fails on a story without a doc comment.

## Decide whether to write a test

These rules are the same for a new component, hook, helper, or command, and for a change to one that exists. Write a test only when the answer to all three questions is yes:

1. **Could it break without anyone noticing?** If a look at the story, or one click in it, would show the break, don't test it.
2. **Is it our own code that could break?** The browser, React, and the packages we use have their own tests.
3. **Is nothing else checking it?** Search the component's stories, its screen-reader test, and any `.test.ts` first. When one comes close, add an assertion to it instead of a new test.

What passes is usually keyboard code we wrote, where focus goes, what a screen reader hears, what a form sends and resets, a callback that must stay silent, a target bigger than it looks, or a real bug that could come back unnoticed.

Never write a test for:

- **Something visible:** position, size, spacing, color, an icon, or text being there. A close button moving from one layout to another is a look, not a behavior.
- **The browser's own work:** Tab reaching a native button, Enter pressing it, arrow keys in native radios or a range input, a `<details>` opening, or a native `disabled`.
- **A prop passed straight along,** such as a `ref`, an `id`, an `href`, or a label, or a click calling `onClick`.
- **The story's own code,** such as state it holds to stand in for an app.
- **Shared code, once per component.** Test a shared hook or panel in one place, not in every component that uses it.
- **A coverage number,** or another test's own code.

**For something new,** list what it does that nobody would see break, and write one test for each. Start from its code, not from the groups under Order the tests or from a similar component's tests:

- **A component** has its stories and its one screen-reader test. It gets more only for what its own code does, such as handling keys, moving focus, or sending a form value. One that only draws something, such as Badge, needs nothing more.
- **A hook or a helper** gets a test for its result, and for the edges its code handles on purpose.
- **A command** gets a test for what it writes, changes, or deletes in an app, and for what it must leave alone.

**For a change,** run the tests that already exist. A refactor, a restyle, or a renamed prop needs no new one. Add a test only when the change brings in behavior that passes the three questions, or fixes a bug that could come back unnoticed.

One behavior gets one test. When two would fail for the same break, keep the stricter one. Before you remove a test because another covers it, open the other one and check that it's staying.

When you finish, say which tests you added and what unnoticed break each one catches. Delete any you can't say that for.

## Order the tests

Every check goes in a behavior story, after every story above: it has a `play` function, spreads the story it tests where it needs that one's props (`...WithDescription`), and carries `tags: ["behavior", "!autodocs"]`, which keeps it off the docs page and, until its tag is picked in the filter, out of the sidebar. The groups come in this order. They're an order, not a checklist: most components need only a few, and many need none.

1. **Names:** our code joins up what a screen reader hears, and the screen-reader test can't check it.
2. **Actions:** a press does something you can't see, or must not report.
3. **Keyboard:** keys our own code handles.
4. **Focus:** our code moves focus, or must not lose it.
5. **Announcements:** a change is read aloud.
6. **States:** loading, busy, disabled, or error blocks something that still looks as if it works.
7. **Forms:** the value is sent, reset, and required correctly, where our code does it.
8. **Layout:** only what nobody would see, such as a hit area bigger than the drawing, or a page that must not scroll behind a dialog.
9. **`RightToLeft`:** always last, and rare. See Check what mirrors.

`stories.test.ts` checks the order. Start each name with its group and say the one thing it proves, such as `KeyboardResizesAColumn` or `FocusStartsOnTheSafeAnswer`. Every story, tests included, is already checked by Axe in every pass, so don't write a test for contrast or for a mode.

## Remember that stories become example code

`packages/registry/scripts/example-code.mjs` turns every variation story into the code an app would write, for the MCP server's `get_component`: the args become props, a `render` function becomes a component, and `args`, `play`, and `fn()` are taken out. `packages/registry/tests/example-code.test.ts` compiles each one against the components.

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

An overlay story renders its own trigger, such as `<Button onClick={() => setOpen(true)}>Open dialog</Button>`, so the story starts closed and a hidden test opens it the way a person does. A ladder story for an overlay renders one button per step and opens one step at a time, because a modal dialog owns the top layer (`Sizes` in `alert-dialog.stories.tsx`).

## Write sample text and wrapper markup

- **Build examples from Adire UI's own components**, never plain HTML that one of them covers: `Button`, `Link`, `Input`, `List`, `DescriptionList`, `Image`, `Card`. A base story may import a composite. Plain elements stay for page structure such as headings, for an element standing in for a framework's own, and where the story is about the plain element (`ButtonClassesOnALabel` in `button.stories.tsx`).
- **Take sample text from adire**, the Yoruba indigo-dyed cloth the library is named after: dyers, cloths, patterns, markets ("Publish the “Indigo Wax” pattern?", "Night market"). Use everyday words. Never use dyeing jargon, lorem ipsum, or a real app's wording.
- **Use African names for people**, from across the continent, such as Adeola Lawal, Gbemi Haruna, Amaka Eze, or Dumisani Vilakazi. Never use a famous person's name.
- **Write labels in sentence case with the noun in the action:** "Delete pattern", never "OK".
- **Lay out wrapper markup with inline `style`** (`style={{ display: "grid", gap: "0.75rem" }}`) or Tailwind CSS classes. Take any color from a theme variable (`var(--color-accent-strong)`), never a raw value, so the story follows every mode and theme.

## Write play tests

- **Start with `const canvas = within(canvasElement);`** and await every `expect` and `userEvent` call. An unawaited call can finish after the test passes.
- **Find elements the way a person does:** by role and accessible name (`canvas.getByRole("button", { name: "Open dialog" })`), then by label or text. A query by role also checks that the role and name exist.
- **Check what a person would notice:** a spy called or not, focus moved, text shown, a control disabled, or an element gone (`expect(canvas.queryByRole("dialog")).toBeNull()`).
- **Wait for a change with `findBy…` or `waitFor`.** Use a fixed wait only to prove something stays, and wait past the component's own timer, as the autoplay tests in `carousel.stories.tsx` do.
- **Test the keys our own code handles,** and only those: reach the component with `userEvent.tab()`, press the keys, and check where focus lands, including where it returns on close. A native button, link, checkbox, or radio needs no keyboard test.
- **Check a style only when it carries meaning nobody would see break,** such as a shape that must survive forced colors. Read it with `getComputedStyle`, and compare it with a value that must differ, so the check can fail.
- **Don't test a hover style.** A simulated hover never matches CSS `:hover`, so the test passes without proving anything.
- **Don't press Escape to close a modal `<dialog>`.** A simulated key press doesn't trigger the browser's close request. Call `dialog.close()`, then `fireEvent(dialog, new Event("close"))`, then check state and focus, as `FocusReturnsWhenItCloses` in `modal.stories.tsx` does. Check real key presses by hand and say so in the doc comment.
- **To prove the page behind an overlay is inert**, click it with `userEvent.click(trigger, { pointerEventsCheck: 0 })` and check that nothing changed.
- **Stub a browser API with `spyOn` in the story's `beforeEach`**, and return the restore function so Storybook runs it after the story (`ActionsDangerScrollsOnlyWithReveal` in `alert.stories.tsx`).
- **Make each check hold in every pass.** Where one can't hold by design, check what does hold there and say why in a comment. `StatesColorsAndChoiceSurviveForcedColors` in `swatch-picker.stories.tsx` checks the colors in every pass, and one more property only where forced colors are on. A check that depends on direction reads `document.documentElement.dir` so it holds in the `rtl` pass.
- **Fix the component when Axe fails.** `preview.tsx` sets `a11y: { test: "error" }` and runs the WCAG 2.2 A and AA rules plus best practices. Never turn a rule off, set `test: "todo"` or `"off"`, or tag a story to skip it. `passes.ts` turns off `color-contrast` only in the forced-colors pass, where Axe can't read the forced colors.

## Check what mirrors

Every story already runs in the `rtl` pass, and Storybook's Direction switch shows any of them right to left. Logical classes mirror by themselves, so a component that only changes sides needs no test.

Write a `RightToLeft` story only when our own code does the flipping and no other test would fail if it stopped, such as an overlay placed at the start or end, a slide moved by a transform, or a code that must keep its order. It comes last, with `globals: { dir: "rtl" }`, the `behavior` tag, and a one-sentence doc comment. Check only what our code flips.

Arrow keys that swap don't need one: a keyboard test that picks its keys from `document.documentElement.dir` already checks them in the `rtl` pass.

## Write the screen-reader test

Every story file has a screen-reader test at `apps/storybook/tests/screen-reader/<component>.test.tsx`; `apps/storybook/tests/screen-reader-coverage.test.ts` fails when one is missing. Names, roles, descriptions, errors, and states belong here, once each, and not in a behavior story too. Test only what our code sets: one short test is enough for a component that's a plain native element. These tests live outside the story files because story files ship to apps. Copy `switch.test.tsx`:

1. Import the stories (`import * as stories from "@/ui/base/switch.stories";`) and get them with `composeStories(stories)`.
2. Render a story with `render` from `./render`, and start the virtual screen reader on the container: `await virtual.start({ container: await render(<Default />) })`.
3. Check what it says with `virtual.lastSpokenPhrase()`: role, name, state, description, and value, such as `"switch, New pattern alerts, not checked"`.
4. In `afterEach`, call `virtual.stop()` and `cleanup()`.

Guidepup's virtual screen reader reads attributes, so it hears a story as it first renders. Leave state that changes later through a DOM property, such as a checkbox's `checked`, to the play tests.

## Make every test able to fail

A test that can't fail proves nothing. For every behavior test:

- **Check the absence as well as the presence:** the close button is gone, the spy was `not.toHaveBeenCalled()`, the dialog is still open after Escape when it must be answered.
- **Break the code before you call the test done:** remove the fix or flip the condition, watch the test fail, then restore the code. Rewrite a test that stays green.
- **Never delete, skip, or loosen a failing check to get a pass.** A failing test means the component is wrong until you show otherwise. When the test itself is wrong, change it on purpose and say why in the commit.

## Check by hand

Automatic checks and checks by hand run together; neither replaces the other. Before a component change is done:

- **Look at the gallery's screenshots** of the component in every mode. Axe can't judge forced colors, and no test sees a layout that looks wrong.
- **Listen with a real screen reader** through the screen-reader script, VoiceOver on a Mac or NVDA on Windows.
- **Press the real keys** a test can't simulate, such as Escape on a `<dialog>`, and record that in the story's doc comment.

The commands are in [references/test-projects.md](references/test-projects.md).

## Write unit tests

Give logic outside rendering a `.test.ts` beside its file when it can go wrong unnoticed: `avatar.test.ts` for `getInitialsFromName`, `list-controls.test.ts` for `useListControls`, `packages/registry/src/lib/number.test.ts`. Cover the result, then only the edges the code handles on purpose, such as empty input, a surrogate pair, or a locale. Put more inputs for one rule in one test, and leave out anything TypeScript already refuses.

- **They run in Chromium** in the `unit` project. A test that imports a new `@/lib/utils/<file>` needs that alias wherever the existing ones are mapped; search for `@/lib/utils/refs` to find each place.
- **Render a hook with the small `renderHook`** in `list-controls.test.ts`, built on React 19's `act` and `createRoot`. No testing library is installed. Unmount in `afterEach`.
- **Control time** with `vi.useFakeTimers()` and `vi.advanceTimersByTime(…)`, and call `vi.useRealTimers()` in `afterEach`, so no test depends on the clock or on another test.
- **Don't mock modules.** The code under test and everything it imports run for real; pass fakes such as `vi.fn()` in as arguments.

## Ship the story

A component's story ships as its own optional registry item, `<name>-story`, in the same change as the component. `pnpm build` writes it: `scripts/sync-manifest.mjs` writes every field of each component's `-story` item, its title, description, and `registryDependencies` included, and adds one after any component whose story file has none. Don't write or edit one by hand: the next build overwrites it.

- **Change a Firebase twin's story with the regular one,** in the same commit (AGENTS.md, Firebase twins). The twins' `-story` items are in `packages/registry/firebase/registry.json`, written the same way.

## When a test fails

1. Read which project and pass failed. A failure in the `storybook` project names the pass when it came from `pnpm test:passes`.
2. Rerun the one story file in that pass (the command is in [references/test-projects.md](references/test-projects.md)), or open the story in Storybook with the toolbar set to match.
3. Fix the component, not the test, unless the test checks the wrong thing. An integrity check in `packages/registry/tests/` points at the file to fix; change the check only when the convention itself changes.
4. After a change to CSS, a style, or a theme, run `pnpm build` before the tests, so the theme variables and `r/` are current.
