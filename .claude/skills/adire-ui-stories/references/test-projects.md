# Test projects, commands, and checks

Where each kind of test runs, how to run it, and what the integrity checks look at. Run every command from the repo root unless a row says otherwise.

## The Vitest projects

Each package runs its own Vitest projects. The browser projects use Playwright, headless.

| Project            | Runs                                                                                             | Config                               | Environment                                                |
| ------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------ | ---------------------------------------------------------- |
| `storybook`        | every story in `packages/registry/src/**/*.stories.tsx`, with Axe and any `play`, in one pass    | `apps/storybook/vitest.config.ts`    | Chromium, or the pass's browser for `webkit` and `firefox` |
| `screen-reader`    | `apps/storybook/tests/screen-reader/**/*.test.tsx`                                               | `apps/storybook/vitest.config.ts`    | Chromium                                                   |
| `unit`             | `packages/registry/src/**/*.test.ts`                                                             | `apps/storybook/vitest.config.ts`    | Chromium                                                   |
| `storybook-styles` | `apps/storybook/tests/*.test.ts`: the style scopes, screen-reader coverage, and the CI pass list | `apps/storybook/vitest.config.ts`    | Node.js                                                    |
| `integrity`        | `packages/registry/tests/**/*.test.ts`                                                           | `packages/registry/vitest.config.ts` | Node.js                                                    |
| `cli`              | `packages/cli/src/**/*.test.ts`                                                                  | `packages/cli/vitest.config.ts`      | Node.js                                                    |

The website has its own tests in `apps/site/vitest.config.ts`; they don't cover the registry's stories.

## The passes

`ADIRE_UI_PASS` picks the pass the `storybook` project runs in, from `apps/storybook/.storybook/passes.ts`. With no value it runs `light`. Each pass sets a mode, a direction, a style, a browser, and Playwright's media emulation:

| Pass            | What changes                                                       |
| --------------- | ------------------------------------------------------------------ |
| `light`         | nothing: light mode, left to right, the default style, Chromium    |
| `dark`          | dark mode, with `prefers-color-scheme: dark`                       |
| `contrast`      | `prefers-contrast: more` in light mode                             |
| `contrast-dark` | `prefers-contrast: more` in dark mode                              |
| `rtl`           | `dir="rtl"` on `<html>`                                            |
| `forced-colors` | `forced-colors: active`; Axe's `color-contrast` rule is turned off |
| `compact`       | the Compact style, the smallest density                            |
| `webkit`        | WebKit instead of Chromium                                         |
| `firefox`       | Firefox instead of Chromium                                        |

Before the passes, `apps/storybook/scripts/test-passes.mjs` runs the canary story in `apps/storybook/canary/`. It must fail with the `button-name` and `target-size` rules, which proves Axe is running. `apps/storybook/tests/ci-passes.test.ts` fails when CI's `passes` matrix and `passes.ts` disagree.

## Run the tests

| Command                                                                                                                              | Runs                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `pnpm test`                                                                                                                          | every package's projects (the stories in `light`), then the canary and every other pass |
| `pnpm test:passes`                                                                                                                   | the canary, then every pass but `light`                                                 |
| `pnpm test:passes rtl dark`                                                                                                          | the canary, then only the passes named                                                  |
| `pnpm --filter adire-ui-registry test`                                                                                               | the integrity checks                                                                    |
| `pnpm --filter @adire-ui/storybook exec vitest run --project unit`                                                                   | one browser project; swap in `screen-reader` or `storybook`                             |
| `ADIRE_UI_PASS=rtl pnpm exec vitest run --project storybook ../../packages/registry/src/base/switch.stories.tsx` in `apps/storybook` | one story file in one pass                                                              |
| `pnpm test:coverage`                                                                                                                 | every project once, with the coverage thresholds in `apps/storybook/vitest.config.ts`   |

- `pnpm test`, `pnpm test:passes`, `pnpm test:coverage`, and `pnpm storybook` regenerate the Storybook style scopes themselves. After a change to CSS, a style, or a theme, run `pnpm build` first.
- Coverage thresholds only rise. Raise them when the suite beats them comfortably; never lower them to pass, and never write a test only to raise the number. CI runs coverage and fails a pull request that drops below them.
- In Storybook (`pnpm storybook`), the toolbar's Mode and Direction switches show a story in dark or right to left, and `&globals=style:compact` in its address shows it in Compact.

## Check by hand

These read the static build, so run `pnpm build-storybook` first. Both take the components to check, by name, or `all`, which takes a long time.

| Command                                                            | Gives you                                                                                                                                                             |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @adire-ui/storybook gallery button`                 | `apps/storybook/storybook-gallery/index.html`: a screenshot of each of the component's stories in every mode. Name modes too to see only those (`gallery button rtl`) |
| `pnpm --filter @adire-ui/storybook screen-reader voiceover button` | `apps/storybook/storybook-screen-reader/voiceover.md`: what VoiceOver says for each of the component's stories                                                        |

Run `npx @guidepup/setup` once per machine before the screen-reader script; VoiceOver speaks and takes the keyboard while it runs. The Screen readers workflow in GitHub Actions runs the same script with NVDA on Windows.

## The real pointer

The browser has a real pointer as well as the events `userEvent` sends. Where it rests differs by system, and in Linux Chromium it can sit over the top corner and open a tooltip there. `apps/storybook/tests/park-pointer.ts` moves it off the page before every story in the Chromium passes. When a story fails only in CI, and only in the left-to-right Chromium passes, check for a hover the story didn't send.

## The integrity checks

These Node.js checks in `packages/registry/tests/` read the registry's files; the `integrity` project runs them. When one fails, fix the file it names. Change a check only when the convention itself changes.

| File                     | Checks                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stories.test.ts`        | every component has a story file; `Default` first; a doc comment on every story; no ladder written by hand; the order of the stories and the tests; only behavior stories have a `play` function, and each carries the `behavior` tag; a `RightToLeft` story, where there is one, sets `dir`                                                                          |
| `registry.test.ts`       | every file in the tree is in a manifest; an item installs every registry file it imports; `r/`, the MCP server's docs, and `theme-variables.json` are current; `argTypes` descriptions name real props; `index.css` imports only files an install brings; exported types, and named types for sets of words; base imports no composite; the two registries stay apart |
| `example-code.test.ts`   | every example in the MCP server's docs compiles against the components, with nothing from Storybook left in it                                                                                                                                                                                                                                                        |
| `slots.test.ts`          | every exported component carries `data-slot="<kebab-name>"`, written out in full, except those in `NO_SLOT`                                                                                                                                                                                                                                                           |
| `classes.test.ts`        | every themed class a component uses exists in the compiled CSS; no font size shares a color's name; every `var()` a component reads is a theme token; right-to-left selectors use `[dir]`                                                                                                                                                                             |
| `shared-classes.test.ts` | no component writes out a class string or a size table that `scales.ts` already has                                                                                                                                                                                                                                                                                   |
| `react-compiler.test.ts` | every file in `src/base`, `src/composites`, and `src/lib` compiles under the React Compiler with nothing skipped                                                                                                                                                                                                                                                      |
| `themes.test.ts`         | the theme files (the `adire-ui-theme` skill)                                                                                                                                                                                                                                                                                                                          |
| `tokens.test.ts`         | the generated design tokens and Figma files (the `adire-ui-theme` skill)                                                                                                                                                                                                                                                                                              |

The Node.js checks in `apps/storybook/tests/` run in the `storybook-styles` project:

| File                             | Checks                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| `screen-reader-coverage.test.ts` | every story file has a screen-reader test                                              |
| `storybook-themes.test.ts`       | the generated style scopes in `.storybook/preview-themes.css` set every style's tokens |
| `ci-passes.test.ts`              | CI's `passes` matrix lists every pass but `light`, each in its own browser             |
