# Test projects and checks

Where each kind of test runs, how to run it, and what the integrity checks look at.

## The Vitest projects

Each package runs its own Vitest projects:

| Project            | Runs                                                                                          | Config                               | Environment                                     |
| ------------------ | --------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------- |
| `storybook`        | `packages/registry/src/**/*.stories.tsx`, with `play` and Axe, in the pass `ADIRE_PASS` names | `apps/storybook/vitest.config.ts`    | Chromium, or WebKit or Firefox for their passes |
| `screen-reader`    | `apps/storybook/tests/screen-reader/**/*.test.tsx`                                            | `apps/storybook/vitest.config.ts`    | Chromium                                        |
| `unit`             | `packages/registry/src/**/*.test.ts`                                                          | `apps/storybook/vitest.config.ts`    | Chromium                                        |
| `storybook-styles` | `apps/storybook/tests/**/*.test.ts`: the Storybook style scopes and screen-reader coverage    | `apps/storybook/vitest.config.ts`    | Node                                            |
| `integrity`        | `packages/registry/tests/**/*.test.ts`                                                        | `packages/registry/vitest.config.ts` | Node                                            |
| `cli`              | `packages/cli/src/**/*.test.ts`                                                               | `packages/cli/vitest.config.ts`      | Node                                            |

## Running them

- `pnpm test` runs them all, then the stories in every other pass.
- `pnpm test:passes` runs only the other passes; name some to run only those: `pnpm test:passes rtl dark`.
- To work on one component, run its story file in one pass from `apps/storybook`: `ADIRE_PASS=rtl pnpm exec vitest run --project storybook <file>`.
- Run one package with `pnpm --filter <package> test` (`adire`, `adire-ui` or `@adire/storybook`), or one browser project with `pnpm --filter @adire/storybook exec vitest run --project <name>`.
- After editing CSS, run `pnpm build` first so the theme variables regenerate. `pnpm test` and `pnpm storybook` regenerate the Storybook style scopes themselves.
- `pnpm test:coverage` checks coverage against the thresholds in `apps/storybook/vitest.config.ts`. The thresholds only ever rise: never lower them to pass, and never write a test only to raise the number.

## The integrity checks

Node-only checks over the registry itself, in `packages/registry/tests/`, run by the `integrity` project. When one fails, fix the code it points at; change a check only when the convention itself has changed.

| File                               | Checks                                                                                                                                                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stories.test.ts`                  | every component has a story; the meta shape; title tier and group; `Default` first; a doc comment on each story; no hand-written ladder; behavior stories below the divider; a `RightToLeft` story in every file                                |
| `registry.test.ts`                 | manifests and the tree agree; dependencies resolve both ways; `r/` matches the source; stylesheet and theme items; every used type exported and every word set named; the Firebase registry stays separate; `base/` never imports `components/` |
| `slots.test.ts`                    | every exported component carries `data-slot="<kebab-name>"`; the `NO_SLOT` exceptions still exist; no slot built from a template                                                                                                                |
| `classes.test.ts`                  | every themed class a component uses exists in compiled CSS; the token contract matches the theme                                                                                                                                                |
| `react-compiler.test.ts`           | every component, hook and lib file compiles under the React Compiler with no skip                                                                                                                                                               |
| `themes.test.ts`, `tokens.test.ts` | theme files and the generated tokens (see the `adire-theme` skill)                                                                                                                                                                              |
