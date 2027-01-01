# Contributing to Adire UI

This guide covers changes to Adire UI itself: its components, themes, stories and its CLI. To use Adire UI in an app, start with the [docs](docs/index.md). The project's conventions, from prop names to CSS variables, are in [AGENTS.md](AGENTS.md); this guide gives the workflow and links there for the rules.

Open an issue before a larger change, such as a new component or a renamed prop, so the approach is agreed first. A typo or a clear bug can go straight to a pull request. Report a security problem privately, as [SECURITY.md](SECURITY.md) describes.

## Set up the repository

You need Node.js 22 or later. CI runs Node.js 24, the version in `.nvmrc`. Corepack installs pnpm at the version pinned in `package.json`.

The repository is a pnpm workspace: the components, styles and themes are in `packages/registry/`, Adire UI's CLI in `packages/cli/` and Storybook in `apps/storybook/`. Run every command from the root.

Install the dependencies and start Storybook:

```bash
corepack enable
pnpm install
pnpm storybook
```

Storybook opens at `http://localhost:6006` with every component and story. The published Storybook is at [storybook.adire-ui.com](https://storybook.adire-ui.com/), and the website at [www.adire-ui.com](https://www.adire-ui.com/).

## Run the checks

Before every commit, run `pnpm check:quick` (formatting, lint and types) and the tests for what you changed. A pre-push hook runs `pnpm check:quick` too; `pnpm install` turns it on, and `git push --no-verify` skips it once.

`pnpm verify` runs everything. It runs these scripts in order and stops at the first failure. CI runs the same on every pull request for the packages and apps the change affects, with each extra pass in its own job, side by side. A pull request that changes only Markdown files runs no checks, and a push to `main` runs them all:

| Script              | What it checks or does                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`    | Type-checks every package                                                                                                                     |
| `pnpm check:format` | Checks formatting with Prettier; `pnpm format` fixes it                                                                                       |
| `pnpm check:css`    | Compiles `index.css` and every theme with Tailwind CSS                                                                                        |
| `pnpm check:theme`  | Runs `adire-ui theme check`: every theme declares every variable in each mode, and its color pairs pass WCAG AA                               |
| `pnpm build`        | Builds the CLI, then the themes, the tokens, the theme variable list and the registry files in `packages/registry/r/`                         |
| `pnpm test`         | Runs the CLI tests, the checks in `packages/registry/tests/`, the unit tests, the screen-reader tests, and every story in every pass with Axe |

`pnpm build` writes `r/`, `tokens/` and `src/css/themes/` in `packages/registry/`. Don't edit them by hand. Rebuild, then commit the result with the change that caused it. CI fails a pull request when they differ from a fresh build.

## Check accessibility

`pnpm test` runs every story in nine passes: light, dark, increased contrast in light and in dark, right-to-left, forced colors, the Compact style, WebKit and Firefox. Axe checks WCAG 2.2 AA in each. While you work on one component, run its stories in one pass:

```bash
cd apps/storybook
ADIRE_UI_PASS=rtl pnpm exec vitest run --project storybook ../../packages/registry/src/base/switch.stories.tsx
```

The pass names are in `apps/storybook/.storybook/passes.ts`. In Storybook, the toolbar's Mode and Direction switches show a story in dark or right to left, and `&globals=style:compact` at the end of its address shows it in Compact.

Every component also needs:

- A `RightToLeft` story, last in its file, that checks what mirrors from element positions and keys. A component with nothing that mirrors goes on the `NOTHING_MIRRORS` list in `packages/registry/tests/stories.test.ts` instead.
- A test in `apps/storybook/tests/screen-reader/` that checks what a screen reader says for its stories.

Two checks need a person to look:

- **Forced colors, right-to-left, dark and Compact:** run `pnpm build-storybook`, then `pnpm --filter @adire-ui/storybook gallery`, and open `apps/storybook/storybook-gallery/index.html`. It holds a screenshot of every story in each of those passes.
- **A real screen reader:** run `npx @guidepup/setup` once to let your terminal control VoiceOver. Then run `pnpm --filter @adire-ui/storybook screen-reader voiceover`, and read `apps/storybook/storybook-screen-reader/voiceover.md`. VoiceOver speaks and takes the keyboard while it runs. The Screen readers workflow in the Actions tab does the same with NVDA on Windows.

## Branch, commit and open a pull request

Branch from an up-to-date `main` and name the branch `type/short-description`, such as `feat/search-input` or `fix/modal-focus`.

Write each commit message as a [Conventional Commit](https://www.conventionalcommits.org/): `type(scope): subject`. The scope is the component or area, such as `tabs`, `data-table`, `themes`, `registry` or `docs`. The subject is lowercase and imperative, with no closing period.

Commit the rebuilt files in `packages/registry/` with your change. CI fails a pull request whose built files don't match the source.

Open the pull request from the template and work through its checklist. The pull request title must also be a Conventional Commit; a CI check fails the pull request when it isn't. Pull requests merge with a merge commit, so your commits reach `main` as you wrote them.

## Add a changeset

A pull request that changes the components, styles, themes or manifests in `packages/registry/`, or `packages/cli/src/`, needs a changeset, and CI checks for one. Test files don't count. Add it with:

```bash
pnpm changeset
```

Pick the package the change affects: `adire-ui-registry` for components, styles and themes, or `adire-ui` for the CLI. Then pick the bump and write one line on what changed, from the user's side. Pick the bump semver calls for: patch for a fix, minor for a feature, major for a breaking change. While a package is below 1.0, a breaking change is a minor bump instead. A change that touches those folders but changes nothing a user gets, such as a code comment, passes with `pnpm changeset --empty`.

The changesets collect on `main` until a release. Changesets then opens a `chore(release): version packages` pull request; merging it bumps each version, writes the changelogs, tags `adire-ui-registry@x.y.z` and publishes `adire-ui` to npm. `npx adire-ui` installs from the newest `adire-ui-registry@x.y.z` tag, so work merged to `main` reaches apps only when it's released.

## Add a component

Each component lives in one of two tiers: `packages/registry/src/base/` for a single element or a group of one base component, or `packages/registry/src/composites/` for one built from base. A `base/` file never imports from `composites/`.

To add a component:

1. Write the file in kebab-case, such as `packages/registry/src/composites/search-input.tsx`. Put `data-slot="search-input"` on the root and `search-input-<part>` on each part, on the element that takes its `className`.
2. Write its story beside it, as `search-input.stories.tsx`. [Write the stories](#write-the-stories) has the rules.
3. Add the component's item to `packages/registry/registry.json`, copying an existing one: its `name`, `type`, `title`, `description` and `files`. Leave out `registryDependencies` and the `-story` item: `pnpm build` writes both from the files.
4. If the component has logic worth testing on its own, add a `.test.ts` beside it.
5. Run `pnpm build`, then `pnpm verify`.
6. Update `docs/` if the change affects something a user sets up or relies on.

The tests in `packages/registry/tests/` fail when:

- A file under `packages/registry/src/` isn't shipped by an item, or an item's dependency is missing or unused.
- A type that an exported component, prop type or function uses isn't exported.
- A set of words a prop accepts has no named type.
- An exported component has no `data-slot`.
- A `base/` file imports from `composites/`.
- A themed class doesn't exist in the compiled CSS.
- A component doesn't compile under the React Compiler.

A reviewer checks what the tests can't:

- Styles use theme tokens only (`bg-accent`, `rounded-md`), never raw colors, sizes or durations.
- Class names are written out in full: `"rounded-md"` compiles and `` `rounded-${size}` `` doesn't. A class map that more than one component uses goes in `packages/registry/src/lib/scales.ts`.
- Interactive parts use native `button`, `a` and `input` elements, and nothing is shown by color alone.
- `"use client"` appears only for hooks, context, browser APIs or an always-rendered event handler.
- Nothing assumes a framework. Next.js, or any other, appears only as one example beside the general case.

## Write the stories

Every component has a story file, and `packages/registry/tests/stories.test.ts` checks its shape:

- The meta ends in `satisfies Meta<typeof Component>` and has `component` and `argTypes`. The file declares `type Story = StoryObj<typeof meta>`.
- The title is `Base/<Group>/<Name>` or `Composites/<Group>/<Name>`. The group is Disclosure, Display, Feedback, Forms, Navigation or Overlay.
- The first story is `Default`, and every story has a doc comment, which Storybook shows as its description.
- Stories that show a variation come first and never have a `play` function. Every test is a story of its own with one, after them, and carries `tags: ["behavior", "!autodocs"]`, which hides them from the docs page and the sidebar. To see them, pick the `behavior` tag in the sidebar's filter.
- Sizes, tones and radius steps come from the `SIZES`, `TONES` and `RADIUS_STEPS` ladders in `packages/registry/src/lib/scales.ts`.

Write story copy in the world of adire cloth: dyers, patterns, markets. `packages/registry/src/base/button.stories.tsx` is a complete example.

## Change a theme

Each theme is built from a style in `packages/registry/styles/` (corners, spacing, type, depth, motion) and the theme's colors and fonts in `packages/registry/themes/`, which names its style on its first line. `pnpm build` writes the result to `packages/registry/src/css/themes/`; edit the sources, not the built files. Each theme declares every variable, with light, dark and high-contrast blocks, so a new variable goes into every theme. `packages/registry/themes/default.css` (the default theme: the Soft style in cyan, yellow and slate) is the starting point for a new theme, and its header describes the file's shape. Every theme in `packages/registry/themes/` ships, so a new theme also needs a `theme-<name>` item in `packages/registry/registry.json` and a row in `docs/theming.md`. Each theme's header names the theme builder preset it was made from, and a test fails unless that preset writes the theme back exactly, so make a theme's colors and fonts in the builder rather than by hand.

After a theme change, run `pnpm build` to regenerate the variable list and the tokens, then `pnpm verify`. `pnpm check:theme` runs the same `adire-ui theme check` that apps run on their own themes.

## Test an install against your changes

When a change affects what an app installs, try it in a scratch app before you open the pull request. The published CLI installs from the latest release, so point your local build at your working copy instead.

1. Build the registry and the CLI:

   ```bash
   pnpm build
   ```

2. Serve `packages/registry/r/` from your machine, and leave it running:

   ```bash
   pnpm serve:registry
   ```

   The registry is now at `http://127.0.0.1:8765/r`.

3. In the scratch app, run your local CLI against that address. Replace `<path-to-adire-ui>` with the path to your clone:

   ```bash
   node <path-to-adire-ui>/packages/cli/dist/index.js init --registry http://127.0.0.1:8765/r
   ```

`init` saves the address in the app's `adire-ui.json`, so later `add` commands install from your local registry too. Setting `ADIRE_UI_REGISTRY=http://127.0.0.1:8765/r` does the same for one command, and saves nothing.

To run your build in a small app of each kind Adire UI supports, run `pnpm test:samples`. It sets each app up, adds every component, switches the theme and builds the app. Name apps to run only those, such as `pnpm test:samples vite`. CI runs all of them when a change affects the CLI or the registry.
