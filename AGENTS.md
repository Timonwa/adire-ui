# AGENTS.md: Adire UI

Adire UI is a themeable React component library for Tailwind CSS v4. Apps install components as source they own with Adire UI's CLI, `npx adire-ui`, which records the app's setup in `adire-ui.json`.

The CLI is published on npm as `adire-ui` and installs from the registry at the newest `adire-ui-registry@x.y.z` tag, `https://raw.githubusercontent.com/Timonwa/adire-ui/adire-ui-registry@<version>/packages/registry/r`, which it looks up through GitHub's API (`chooseRegistry` in `packages/cli/src/registry.ts`), so a merge to `main` reaches installs only once it's released. Storybook is live at [storybook.adire-ui.com](https://storybook.adire-ui.com/), and the website at [www.adire-ui.com](https://www.adire-ui.com/).

## Commands

The repo is a pnpm 11 workspace (pinned through Corepack) on Node.js 22 or later, with these packages: the registry in `packages/registry/` (`adire-ui-registry`), the CLI in `packages/cli/` (`adire-ui`), the logo and icon in `packages/brand/` (`@adire-ui/brand`), the shared tsconfig presets in `packages/typescript-config/` (`@adire-ui/typescript-config`), Storybook in `apps/storybook/` (`@adire-ui/storybook`) and the website in `apps/site/` (`@adire-ui/site`). Each has a short `AGENTS.md` with its own commands and tests; the rules are all here. The root commands run each package's scripts through Turborepo (`turbo.json`), in dependency order and cached, so a repeat run with nothing changed is instant. Run these from the root:

```bash
pnpm install          # install dependencies
pnpm storybook        # every component and story at localhost:6006
pnpm dev:site         # the website at localhost:3000
pnpm build            # the CLI, then the registry: the manifests' generated parts, themes, tokens, theme variables, r/ and r/firebase/, then r/docs/ for the MCP server; then the website's docs examples and its static export
pnpm lint             # ESLint in the website
pnpm typecheck        # tsc in every package
pnpm check:format     # Prettier check; pnpm format writes
pnpm check:quick      # formatting, lint and types: what the pre-push hook runs
pnpm check:css        # compile index.css and every theme with Tailwind CSS
pnpm check:theme      # every theme declares every variable in each mode and passes WCAG AA (adire-ui theme check)
pnpm test             # every package's Vitest projects, then the stories in every pass
pnpm test:passes      # the stories in every pass but light; name passes to run only those (pnpm test:passes rtl dark)
pnpm test:samples     # the built CLI in a real app of each kind: setup, every component, a theme, then the app's build
pnpm serve:registry   # serve packages/registry/r at http://127.0.0.1:8765/r to test local changes
pnpm generate:brand   # render the logo and icon rasters from packages/brand/svg
pnpm changeset        # add a release note for this change
pnpm check:docs       # components with no page, and pages still "Coming soon."; report only, run before a release
pnpm check:twins      # doc comments that differ between a Firebase twin and its regular file; report only
pnpm verify           # every check above, the build, then the tests
```

Before every commit, run `pnpm check:quick` and the tests for what you changed, such as one component's stories in the passes it touches; a pre-push hook in `.githooks/` runs `pnpm check:quick` again, and `pnpm install` turns it on. `pnpm verify` runs everything, every pass included, and CI runs the same on every pull request. After a change to `packages/registry/` or the CLI, run `pnpm build` and commit the rebuilt `registry.json` and `firebase/registry.json`, `src/css/themes/`, `r/` and `tokens/` in `packages/registry/` with that change; CI fails when they differ from the build.

## Structure

```text
packages/registry/        the library, package adire-ui-registry
  src/base/               components that render one element, each with its story
  src/composites/         components built from base, *-shared.tsx internals, *-firebase twins
  src/lib/                cn, scales (shared prop vocabularies and class maps), number, refs
  src/css/                index.css, partial stylesheets, theme-variables.json, themes/ (built)
  src/public/             adire-ui-mode.js, the mode script for apps rendered only in the browser
  styles/                 the styles: corners, spacing, type, depth and motion, one file each
  themes/                 the theme sources: colors and fonts, each naming its style
  registry.json           the @adire-ui manifest
  firebase/               the @adire-ui-firebase manifest and its README
  scripts/                manifest, theme, token and variable builds, the CSS check, the local registry server
  tests/                  registry, story, slot, theme, token, class and React Compiler checks
  app.css                 a stand-in app stylesheet for pnpm check:css
  r/, tokens/             written by pnpm build; tokens/ holds each theme in the W3C Design Tokens format (2025.10) and, in tokens/figma/, one Figma file per mode
packages/cli/             Adire UI's CLI: TypeScript, no runtime dependencies
  sample-apps/            one small app per kind of project, set up and built by pnpm test:samples
packages/brand/           the logo and icon: authored SVGs, rasters rendered from them, AdireUiLogo
packages/typescript-config/ the tsconfig presets every package extends, with the registry's import paths
apps/site/                the website: Next.js, exported as static files, rendering Adire UI from packages/registry/src
apps/storybook/           Storybook: .storybook/ config, the Introduction, Foundations and (hidden) Brand pages, browser tests and coverage
docs/                     user guides, starting at docs/index.md
scripts/                  repo tools: release.mjs, seed-labels.mjs, vercel-ignore.sh
_private/                 gitignored notes and the install-test starters
.claude/skills/           project skills, one recurring job each
```

- The tiers are `base/` and `composites/` (named 29 December 2026: everything Adire UI ships is a component, so the second tier is named for being built from base). A group made only of one base component, such as AvatarGroup or ChipGroup, stays in base beside it (1 January 2027). The tiers stay separate in the repo, at install, in imports, in Storybook and in the docs. The names `blocks` (page sections) and `templates` (whole pages) are kept for later tiers. A composite does one job and takes the app's own content, however wide it is, so Banner is a composite; a block is a ready-made section put together from several components, such as a pricing table (30 December 2026).
- A file installs by its manifest path's folder (`targetFor` in `packages/cli/src/install.ts`): `src/base/` to `<ui>/base/`, `src/composites/` to `<ui>/composites/`, `src/lib/` to `<lib>/utils/`, and `src/css/` to an `adire-ui/` folder beside the app's stylesheet. Manifest paths are relative to `packages/registry/`. `adire-ui.json` holds the app's folders and aliases.
- Registry code imports `@/ui/…` and `@/lib/utils/…`; the CLI rewrites them to the app's aliases, and `packages/typescript-config/registry.json` maps them to `packages/registry/src/` for the registry and Storybook. A preset is extended as one chain (`registry.json` and `nextjs.json` each extend `react.json`), because Next.js's bundler ignores an `extends` array.
- `adire-ui init` copies `adire-ui-mode.js` into the public folder of an app rendered only in the browser; server-rendered apps use `ThemeModeScript`.
- Files are kebab-case and flat in their tier. A `.test.ts` sits beside a component only when it has logic to test. A file in `src/composites/` that isn't a component of its own, such as a `*-shared.tsx` internal or `paging.tsx`, is marked `"meta": { "support": true }` in its manifest, so it needs no story or page of its own.

## Skills

The project skills in `.claude/skills/` carry the detail behind these rules. Open the one for the job before starting it:

| Skill                    | Use it to                                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `adire-ui-components`    | build or change a component, hook or helper, and name or rename anything in it                       |
| `adire-ui-accessibility` | get markup, keyboard, focus, contrast and announcements right                                        |
| `adire-ui-stories`       | write stories, play tests, unit tests and the registry's integrity checks                            |
| `adire-ui-theme`         | change a theme or token, or add a theme                                                              |
| `adire-ui-cli`           | change Adire UI's CLI and test it on real app starters                                               |
| `adire-ui-docs`          | write docs pages, READMEs, comments, commits, PRs and changesets; keep this file and the skills true |

## Code

- TypeScript is strict with `noUncheckedIndexedAccess`, so the code passes the strictest setting an app might use. Prettier runs with its defaults.
- A dependency more than one package uses is versioned once in the `catalog` in `pnpm-workspace.yaml`, and each package writes `"catalog:"`.
- Adire UI works in any React setup: Next.js, React Router, Vite, TanStack Router or a custom one. In code, comments, registry descriptions and docs, a framework appears only as one example beside the general case.
- Components are server-safe. Add `"use client"` only for hooks, context, browser APIs or an always-rendered event handler. Leave it off where a server page passes a function prop, such as `Pagination`'s `href`.
- Every component takes a `ref`. Export every type an exported component, prop type or function uses.
- Build for keyboard and screen readers first: native `button`, `a` and `input`, and nothing shown by color alone.
- A custom form control with a `name` submits its value through a hidden input, so it works in any form setup.
- `DataTable` owns its toolbar, header, rows, footer and pagination as separable parts; apps don't rebuild them around it.
- `packages/registry/tests/react-compiler.test.ts` runs every file in `src/base`, `src/composites` and `src/lib` through the React Compiler and fails on any function it skips. Rewrite the code; never suppress the rule.
- A hook takes what it acts on as its first parameter and everything optional in a trailing options object (`useEscapeKey(onEscape, { enabled })`), so it can gain an option without breaking a call (29 December 2026). Public hooks and helpers live in `src/lib/` files named for their job, never in a `*-shared.tsx` file.
- Hooks and helpers take the best of Adire UI and the owner's packages, `@timonwa/react-hooks` and `@timonwa/app-utilities`: on each point, whichever handles more cases wins. Copy that behavior in with a one-line comment naming the source; never add either package as a dependency.
- Comment only the reason the code can't show: one line by default, up to three when it needs more, five at most for something critical. Keep existing comments unless they're wrong.
- A doc comment (`/** … */`) on an exported component, prop, type, constant or function is user documentation, not a code comment: the website's props and exports tables show it, and the MCP server's docs fall back to it after a story's `argTypes` description. Every one gets a doc comment that says what it's for, even where the name seems to say it, because a missing one shows as a dash. A prop whose default is set anywhere but the component's own destructuring, such as in a part it's passed to, or whose destructured default is a name that doesn't show the value, carries a `@default` tag, which the props table and the MCP docs read and prefer. Writing a component's docs page includes reviewing these and its `argTypes` descriptions, editing weak ones and adding missing ones.
- Import order: React, external packages, internal aliases, then relative paths.
- Components make no network calls, and `dangerouslySetInnerHTML` appears only in `ThemeModeScript`'s fixed inline script. The CLI fetches registry files from the address it was given, GitHub's tag list to find the newest release, and npm's version list for its update notice, which sends nothing about the app or the person (30 December 2026).

## Naming

These are Adire UI's naming decisions.

- Props types end in `Props`. Named word sets are exported PascalCase types (`Size`, `ThemeModeToggleVariant`), and every word-set prop has one. Constants are `UPPER_SNAKE_CASE` (`SIZES`).
- Callbacks are `on` plus what happened (`onClose`, `onPageChange`). A callback that reports a new value is `onValueChange(value)`, on props and value objects alike. `onChange` stays only where a native element passes its event through (Input, Checkbox, NativeSelect, Switch, Textarea, Radio). Opening and closing report `onOpenChange(open)`.
- Boolean props are bare words, as in HTML: `disabled`, `loading`, `striped`, `dismissible`. A prop that shows or hides a part names the change from its default: `showLabel` when the label is hidden by default, `hideLabel` when it's shown. Uncontrolled starting values begin with `default` (`defaultOpen`).
- Returned state that answers a question starts with `is`, `has` or `can` (`isPending`, `hasNextPage`).
- Visible text and accessible names end in `Label` (`resetLabel`); a group of them is a `labels` object.
- "Style" means a look, one file each in `packages/registry/styles/`: Balanced, then four opposite pairs, Compact and Roomy, Sharp and Soft, Plain and Bold, Crisp and Calm. List them in that order. Adire UI's stylesheets are "css": `src/css/`, its main `index.css`, the `css` item and `adire-ui.json`'s `css` field. Never use "styles" for stylesheets.
- Color ramps are `--color-<family>-<step>`. The gray ramp is `base`, because a `neutral` ramp would replace Tailwind CSS's own `neutral` palette in every app.
- Roles are plain words (`--accent`, `--bg`, `--text`, `--border`), and text on a filled role is `--on-<role>`. A tone runs `--<tone>`, `-strong` (a darker fill), `-soft` (a tint) and `-text` (text on the tint or the page).
- Theme seeds are plain words: `--radius`, `--type-ratio`, `--density`. `--density` is the spacing unit inside Adire UI's components (`[data-slot] { --spacing: var(--density) }` in `base.css`), so an app's own classes keep Tailwind CSS's `--spacing`.
- Every component names its root `data-slot="<kebab-case export name>"` and its parts `<component>-<part>` (`card-header`), on the element that takes `className`. A nested Adire UI component keeps its own slot. `packages/registry/tests/slots.test.ts` checks every exported component; its `NO_SLOT` list holds the few with no element of their own. A one-line comment just above each `data-slot` says what the part is; the docs page's slots table shows it.

## Styling and themes

- Style with theme tokens through utilities (`bg-accent`, `rounded-md`), never raw values. Write class names out in full, since `` `rounded-${size}` `` compiles to nothing; a class string or map three components use goes in `packages/registry/src/lib/scales.ts`, and `packages/registry/tests/shared-classes.test.ts` fails on a copy of one (31 December 2026).
- A theme is a style plus colors and fonts. In `packages/registry/`, a style is a file in `styles/`; a theme's colors and fonts are a file in `themes/`, which names its style on its first line (`/* @style soft */`) and holds two placeholders, and `scripts/build-themes.mjs` writes each style's `@theme` and `:root` blocks into them, marked `Style: <Name>`, to build `src/css/themes/`. Adire UI ships every theme in `themes/` as a `theme-<name>` item that installs an exact copy of its file. `default.css` is the default theme (the Soft style in cyan, yellow and slate), what `init` installs and Storybook shows, and the starting point for a new theme; `npx adire-ui theme <name>` installs and switches to another. Each theme's header names its theme builder preset, and the preset writes the theme back exactly (`packages/cli/src/custom-theme.test.ts`). Each theme declares every variable in `src/css/theme-variables.json`, which `pnpm build` writes.
- Modes are attribute-based (`data-mode`), set before first paint by `ThemeModeScript` or `adire-ui-mode.js`. Each theme writes them as selector blocks: a dark block and its system-dark copy, and the same pair for high contrast.
- Don't convert the themes to `light-dark()`: it was ruled out on 21 December 2026 because Tailwind CSS v4 supports older browsers than `light-dark()` does. The data and when to revisit are in #9.
- Themes load no fonts; apps bring their own through `--font-family`.
- Apps never edit Adire UI's base stylesheets (`index.css` and its partials); their theme file is theirs to edit, and the CLI never overwrites a changed file. Their stylesheet imports Tailwind CSS, then `adire-ui/index.css` (the one line `adire-ui init` adds, right after Tailwind CSS), then their own `overrides.css`. No item installs or edits the app's stylesheet or an `overrides.css`.
- One line in `index.css` names the active theme. Each theme item ships only its theme file, and the CLI rewrites that line from `adire-ui.json`.

## Stories and tests

- Stories are CSF3 with `satisfies Meta<…>`, `component` and `argTypes`, titled `Base/<Group>/<Name>` or `Composites/<Group>/<Name>`. The groups are Disclosure, Display, Feedback, Forms, Navigation and Overlay.
- The first story is `Default`, the least code the component needs: what it requires, plus a name for screen readers where it needs one. Any other prop goes in a story of its own, and neither `Default` nor the meta repeats a prop's default (30 December 2026). A component's docs page follows the same rule in its first example and its usage snippet. `packages/registry/tests/default-stories.test.ts` checks the stories, and lists the few optional props a component shows nothing useful without. Every story has a doc comment. The other stories follow in one order on every component: `Variants`, `Tones`, `Sizes`, `Radii`, how it starts (`Preselected`, `OpenAtFirst`), other options, states, what it can do, `CustomClasses`, each showing one option with its values labeled (30 December 2026). The `adire-ui-stories` skill has that order and the tests' own. A story to look at never has a `play` function, because Storybook runs it on screen and the component clicks and types by itself (31 December 2026). Then come the behavior stories, which hold every test: each carries `tags: ["behavior", "!autodocs"]`, which keeps it out of the docs page and, until its tag is picked in the filter, out of the sidebar. It still runs as a test. Use the `scales.ts` ladders (`SIZES`, `TONES`, `RADIUS_STEPS`) rather than writing steps out. `packages/registry/tests/stories.test.ts` checks these rules.
- A component's story and its `-story` registry item ship in the same change.
- Every story runs in every pass in `apps/storybook/.storybook/passes.ts`: light, dark, increased contrast in light and dark, right-to-left, forced colors, the Compact style, WebKit and Firefox. Axe checks WCAG 2.2 AA in each, and a canary story fails on purpose first, so a setup where Axe stops running can't pass. An assertion that can't hold in one pass by design checks what holds there instead, with a comment.
- Where something in a component mirrors, its story file ends with a `RightToLeft` story that asserts what does, from element positions and keys. `stories.test.ts` checks it, and lists the components with nothing that mirrors.
- Every story file has a screen-reader test in `apps/storybook/tests/screen-reader/`: what Guidepup's virtual screen reader says for its stories as they first render. It reads attributes, so state that changes later through a DOM property stays with the play tests.
- Back each behavior test with a negative check, so a broken component can't pass.
- `packages/registry/tests/registry.test.ts` checks that the manifest matches the tree and that `r/` is current. It also fails on a missing or extra dependency, and on an `index.css` import that doesn't install beside it.
- The browser tests (stories, screen-reader tests and the registry's `*.test.ts`) and coverage run from `apps/storybook/vitest.config.ts`; the integrity checks from `packages/registry/vitest.config.ts`; the CLI's tests from `packages/cli/vitest.config.ts`.

## Firebase twins

`@adire-ui-firebase` is a second registry for apps that page by Firestore cursor, with Previous and Next and no page numbers. It holds twins of `data-table`, `card-grid`, `pagination` and `paging`.

- The manifest is `packages/registry/firebase/registry.json`, built into `packages/registry/r/firebase/`. The sources sit in `packages/registry/src/composites/` with a `-firebase` suffix and keep it when installed, because they import each other by those names. Item names drop it (`@adire-ui-firebase/data-table`).
- A change to one of the four, or to its stories, goes into its twin in the same commit, in both directions. `pnpm check:twins` lists the doc comments that differ, for you to judge; the paging props differ on purpose. `pagination-firebase` is a rewrite, so mirror its behavior, not its lines.
- Firebase items depend on shared `@adire-ui/…` items (`cn`, `scales`, `checkbox`) and never on the regular four; `packages/registry/tests/registry.test.ts` enforces it.
- Firebase appears only in `packages/registry/firebase/README.md` and the website's unlisted pages in `apps/site/content/docs/firebase/`. Storybook leaves the twins' stories out, though they run as tests; `ADIRE_UI_FIREBASE=1 pnpm storybook` shows them. Never name it in `README.md`, `CONTRIBUTING.md`, `docs/` or a listed page of the site. Update that README when the twins change in a way users notice.

## Copy and Markdown

- Every word a person reads follows Adire UI's voice and its shared wording, in `.claude/skills/adire-ui-docs/references/voice.md`: the website, the docs, the READMEs, the CLI's messages, the blog and the agent skill (31 December 2026).
- Use American English everywhere: docs, story copy, default labels, comments and identifiers (color, gray, behavior, center).
- Everything is named Adire UI (decided 26 December 2026): text, messages and comments say "Adire UI", and code names say `adire-ui` (`npx adire-ui`, `adire-ui.json`, `@adire-ui/…`, the registry package `adire-ui-registry`). Only "adire" the cloth in sample data stays.
- Write every tool and framework name the way it writes itself: Next.js, Tailwind CSS, Node.js, React Router, TanStack Start, Vite, Astro, Storybook, Figma.
- Story and doc copy comes from the world of adire cloth: dyers, patterns, markets. People in it have African names (30 December 2026). Use sentence case, plain and direct, with no marketing adjectives.
- Never mention other component libraries. Adire UI is described by what it does, in plain words, in `FEATURES.md`; update it in the same change as a feature it describes.
- Never name the owner's private or client projects in code, commits, PRs or docs; write "projects that test Adire UI".
- Writing a file from scratch starts from a blank page, with the current file only as context; updating a file keeps what's still true and fixes the rest. Lead with what the reader needs, keep sentences short, and verify every command, prop and path against the code.
- Write docs that stay true: no counts of things that grow, no hand-kept list of what a command already shows, no sample output with numbers that change, and no words that expire ("currently", "yet", "for now"). State a rule so it holds after the next release.
- Put each rule where its reader looks: how agents work goes here and in `.claude/skills/`; what a contributor needs goes in `CONTRIBUTING.md`; what a user needs goes in `docs/`.
- Never hard-wrap Markdown prose: one physical line per paragraph or list item.
- Creating or changing a component, or writing or updating its docs page, covers all of its text in the same branch and pull request: the page, its doc comments, its story's `argTypes`, its `registry.json` entries (and `firebase/registry.json` for a twin), and `FEATURES.md` or `README.md` where they describe it. The `adire-ui-docs` skill has the list.
- Docs describe how Adire UI works now. Update `docs/` in the same change as the code it describes; contributor rules are in `CONTRIBUTING.md`.

## Workflow

- The default branch is `main`. Branch as `type/short-description`.
- Commits are Conventional Commits, `type(scope): subject`: a lowercase imperative subject of 100 characters or fewer, no trailing period, scoped to the component or area (`data-table`, `registry`, `themes`).
- Group a change into a few commits by purpose, never one per component. Keep each file whole in one commit, and a component with its story and registry entries.
- Before grouping, run `git reset` and confirm `git diff --cached --name-only` prints nothing. A coding agent stages one group, shows it, and commits, pushes or opens a pull request only when the person it works for asks.
- A PR that changes `src/`, `styles/`, `themes/`, `registry.json` or `firebase/` in `packages/registry/`, or `packages/cli/src/`, adds a changeset (`pnpm changeset`); CI's `changeset` job checks it, and `pnpm changeset --empty` covers an internal-only change. Bump by semver: patch for a fix, minor for a feature, major for a breaking change, and minor instead of major while a package is below 1.0.
- PR titles are Conventional Commits (`pr-title.yml`); bodies follow `.github/pull_request_template.md`. CI (`ci.yml`) runs `verify` (every check, the build and every test once, with the canary), one `passes` job per extra pass side by side, the committed-build check, the CLI tests on Windows and one `samples` job per app in `packages/cli/sample-apps/`. On a pull request, its `changes` job (`scripts/ci-affected.mjs`) limits them to the packages and apps the change affects, through Turborepo's `--affected`: a change to Markdown alone runs none, and a change outside `packages/` and `apps/` runs everything. A push to `main` runs everything. `apps/storybook/tests/ci-passes.test.ts` fails when the `passes` matrix and `passes.ts` disagree.
- A maintainer merges with a merge commit, `gh pr merge <n> --merge`, once CI passes and the branch is done. Never squash or rebase. A contributor's part ends at a pull request with CI passing.
- On `main`, `release.yml` opens a "chore(release): version packages" PR from the pending changesets. Merging it versions `adire-ui-registry` (private, tagged `adire-ui-registry@x.y.z`) and `adire-ui` (published to npm through Trusted Publishing) separately. The version PR rebuilds `r/`, so the registry's index records the new `adire-ui-registry` version, and the CLI installs from the newest `adire-ui-registry@x.y.z` tag (`main` only before the first release); `adire-ui update` reads the recorded version's tag as its merge base. A maintainer decides when to merge the version PR and release, and runs `pnpm check:docs` first to see which pages are still to write. A transient `npm publish` failure is retried by `scripts/release.mjs`. There are no per-release registry folders; from 1.0, each major gets its own. `scripts/release.mjs` publishes nothing while the CLI is still 0.0.0, so no push to `main` publishes before the first version PR merges.
- Vercel deploys Storybook and the website as two projects from this repo, each with its app folder as its Root Directory and its own `vercel.json` there: `apps/storybook/vercel.json` builds into `storybook-static/`, and `apps/site/vercel.json` builds the static export into `out/`. The repo root has no `vercel.json`, because Vercel applies a root one to every project. Each file's `ignoreCommand` runs `scripts/vercel-ignore.sh` with the paths that app reads: it skips a preview of the owner's own commits, so only contributors' pull requests get one (fork protection holds those until the owner approves), and otherwise skips the build when a commit touches none of those paths; add a path there when the app starts reading it. The website is static on purpose, because pages that refresh themselves use Vercel's allowance with every bot that visits (1 January 2027), so `refresh-site.yml` rebuilds it daily and after a release through a deploy hook, the `VERCEL_SITE_DEPLOY_HOOK` secret, and the script lets a rebuild of an older commit through. Each file's `git.deploymentEnabled` turns off deployments for the bot branches (`changeset-release/**`, `changesets-ghcommit-temp/**`, `dependabot/**`), whose previews nobody opens.
- To test a local change in an app, run `pnpm serve:registry` and point the CLI at it with `ADIRE_UI_REGISTRY=http://127.0.0.1:8765/r` or `--registry`. Copy a starter from `_private/install-tests/real/` and test on the copy.

## Never

- Commit or push without the owner's permission, or push to `main`.
- Hand-edit `r/`, `tokens/` or the built `.css` files in `src/css/themes/` in `packages/registry/`, a manifest item's `registryDependencies` or a `-story` item (`scripts/sync-manifest.mjs` writes them), or `pnpm-lock.yaml`, or use a package manager other than pnpm.
- Delete, skip or weaken a failing test; fix the code.
- Disable TypeScript strict mode or a check.
- Add a runtime dependency to the CLI, or depend on the owner's packages.
- Commit secrets or `.env` files.
- Edit the starters in `_private/install-tests/real/`.

## Keeping this file true

This file holds the rules: commands, structure, conventions, recorded decisions and hard limits. Each package's and app's own `AGENTS.md` holds its commands and tests, and each skill in `.claude/skills/` holds one recurring job and points here rather than repeating it. `CLAUDE.md` holds only `@AGENTS.md`. They're written by the `adire-ui-docs` skill.

Before committing, check whether the change makes any of them untrue, and update them in the same change when it:

- renames or moves a file, folder, command, script or check they name;
- adds or removes a command, script, folder, test or CI job;
- settles a decision an agent would otherwise reopen, such as `light-dark()` in #9;
- proves an instruction wrong in practice.

Check each claim against the code before writing it. Replace a rule that no longer holds rather than adding one beside it, and record a decision in one line with its reason and its issue or date. Keep this file under 200 lines, and one job per skill: what's needed every time goes in `SKILL.md`, and a checklist or lookup material in a `references/` file beside it.
