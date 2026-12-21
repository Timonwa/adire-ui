# AGENTS.md — Adire UI

Adire UI is a themeable React component library for Tailwind CSS v4. Apps install each component as source they own, with Adire's own CLI (`npx adire`). Adire is its own library — its own components, tokens, themes, CLI and project file (`adire.json`) — not built on shadcn/ui or designed to fit a shadcn project. Other libraries are context to learn from, never the model to follow.

## Tech Stack

- **Project type / tooling**: a small pnpm workspace — the root is the registry (private package `adire-ui`), `cli/` is the `adire` CLI (package `adire`) — pnpm 11.1.1, Node 22+.
- **Framework**: none — a component registry built with Adire's own CLI (`adire build`) and installed with it (`npx adire`). It must work in any React setup: Next.js, React Router, Vite, TanStack Router or a custom one.
- **Language**: TypeScript 5.9 strict plus `noUncheckedIndexedAccess` (so the code passes the strictest setting an app might use), React 19.
- **Rendering**: components are server-safe by default; `"use client"` only where a component needs the browser (see Boundaries).
- **Styling**: Tailwind CSS v4, themed through CSS variables; DTCG tokens in `tokens/`.
- **Validation**: None.
- **Auth**: None.
- **Data store**: None.
- **Code quality**: Prettier (its default settings: two-space indentation), `tsc --noEmit`, a CSS check script, and Vitest (unit tests plus Storybook stories run in the browser with Axe).

Language / framework standards (bucket A — enforced everywhere, detail in the named skills):

- **TypeScript** — strict, inference-first; no `any` / unsafe casts (`typescript-best-practices`).
- **React** — derive-don't-sync (you-might-not-need-an-effect), React 19 idioms, let the React Compiler memoize (`react-best-practices`).
- **Next.js** — not used here. Next.js may appear only as one example beside the general case, never as the assumed framework.
- **UI & design** — every component built from one design system, no one-offs; tokens/theming via `tailwind-css`, cohesion/governance via `design-system`, design quality via `frontend-design`, semantic markup via `html-best-practices`, a11y via `accessibility`; hand-authored vectors via `svg-generation`.
- **Brand & copy** — voice and UI copy via `branding`; this project's specifics are under Brand & Voice below.
- **Monorepo** — two packages only (root and `cli/`); no Turborepo.
- **Firebase** — the library itself has no Firebase code. A separate registry holds cursor-paged twins of the data components for Firebase apps; see Data Store below.
- **Backend / API** — not applicable.
- **Redis** — not applicable.
- **DevOps** — GitHub Actions run `pnpm verify` on every PR and push, and Changesets cuts releases (see CI/CD below; `devops` for anything added later).
- **Security** — client-side rules via `frontend-security`; no server side.
- **Audits** (manually invoked, on request) — the audits bundles carry one red-team audit per domain (`accessibility-audit`, `storybook-audit`, `conventions-audit`, `dependency-audit`, `frontend-audit`, `performance-audit`, `codebase-audit`, `security-audit`), each writing a scored report to `_reports/`; run them all via `audit-all`. Audit phase: `development`.

## Repository Structure

```txt
registry/base/        single-element components, each with a .stories.tsx beside it
registry/components/  composed components, the *-shared.tsx files they share, and the *-firebase twins
registry/lib/         cn.ts and scales.ts (the shared prop vocabularies and ladders)
registry/styles/      styles.css (the entry, naming the active theme), base/typography/forms/prose/utilities CSS, and themes/
registry.json         the @adire manifest: every installable item, its files and dependencies
cli/                  the adire CLI (npx adire init/add): its own package, TypeScript, no runtime dependencies
registry-firebase/    the @adire-firebase manifest (registry.json) and its own README
r/                    generated registry output (r/firebase/ for @adire-firebase) — never hand-edit
tokens/               generated DTCG tokens and types — never hand-edit
scripts/              build and check scripts for the repo itself
tests/                registry, story, theme, token and class checks
.storybook/           Storybook config and the Foundations pages
docs/                 user guides (index, getting-started, components, theming)
templates/            parked template candidates — not installable, not tested
_private/             gitignored working notes
.claude/skills/       project skills: the steps for recurring jobs (component, theme, naming, CLI, workflow, agent files)
```

Conventions:

- **Tiers** are `base/` (one element) and `components/` (built from others). They stay separate everywhere: in the repo, at install (`<ui alias>/base/`, `<ui alias>/components/` — `src/ui/…` with `"ui": "@/ui"`), in imports, in Storybook (Base, then Components, each by group) and in the docs. `blocks` is kept for page sections and `templates` for whole pages, when they exist.
- **Files are kebab-case** and sit flat in their tier: `search-input.tsx` with `search-input.stories.tsx`, and a `.test.ts` only where there is logic to test.
- **Install locations** come from the file's path, not the manifest: `registry/base/` → the app's `ui/base/`, `registry/components/` → `ui/components/`, `registry/lib/` → `lib/utils/`, `registry/styles/` → an `adire/` folder beside the app's stylesheet. The app's folders and import aliases are in its `adire.json`. Inside the repo, `tsconfig.json` maps `@/lib/utils/cn` and `@/lib/utils/scales` to `registry/lib/`, and `@/ui/*` to `registry/`.
- The `code-structure` / `scaffold-*` skills describe apps, not this registry; don't apply their app layout here.

## Setup & Commands

Package manager: **pnpm** (lockfile: `pnpm-lock.yaml`), pinned through Corepack.

```bash
pnpm install          # install deps
pnpm storybook        # run locally — every component and story on localhost:6006
pnpm build            # tokens, theme variables, the CLI, then adire build into r/ and r/firebase/
pnpm typecheck        # type check   — used by pr-review to verify fixes
pnpm check:css        # CSS check (no linter beyond this and Prettier)
pnpm format           # format (check:format to check only)
pnpm test             # Vitest: unit tests and every story in the browser, with Axe
pnpm serve:registry   # serve r/ on 127.0.0.1:8765 for local installs before launch
```

Also `pnpm check:theme` and `pnpm check:contrast` (every theme declares every variable and passes WCAG AA, run through the CLI's `adire check`, the same check apps run), and `pnpm verify`, which runs all of the above in order.

Before committing: `pnpm verify`.

## Git

- **Default / base branch**: `main`.
- **Branch naming**: `type/short-description`.
- **Protected branches** (never push directly): `main` — push only when the user asks.

## Naming Conventions

| What                           | Convention                  | Example                                        |
| ------------------------------ | --------------------------- | ---------------------------------------------- |
| Component props                | `Props` suffix              | `ButtonProps`                                  |
| Named word sets (prop unions)  | clean PascalCase, exported  | `DropdownAlign`, `Size`                        |
| Constants (incl. `as const`)   | `UPPER_SNAKE_CASE`          | `SIZES`, `FIELD_TEXT`, `SWATCH_TOKENS`         |
| Components                     | PascalCase                  | `SearchInput`, `DataTable`                     |
| Component / story / test files | kebab-case (registry style) | `search-input.tsx`, `search-input.stories.tsx` |
| Shared internals               | `-shared` suffix            | `paged-shared.tsx`, `modal-shared.tsx`         |
| Registry items                 | file name; stories `-story` | `search-input`, `search-input-story`           |

This registry deviates from the house PascalCase file rule on purpose: the CLI installs files under their registry names, and kebab-case matches what consumers expect.

**Identifiers** — names say what they do and what they own: functions and helpers are verb-first (`getButtonClasses`); hooks are `use*`. The agreed standard for props and tokens:

- **Callbacks** are `on` + what happened: `onClose`, `onDismiss`, `onPageChange`, `onSortChange`. A callback that reports a new **value** is `onValueChange(value)`, on component props and on value objects alike (`filter.onValueChange`, `search.onValueChange`); `onChange` is kept only where a native element passes its event through (Input, Checkbox, Select, Switch, Textarea, Radio). Opening and closing reports `onOpenChange(open)`.
- **Boolean props** use the bare word, as HTML does: `disabled`, `required`, `loading`, `busy`, `striped`, `fullWidth`, `dismissible`. Showing or hiding a part is named for the change from its default: `showLabel` when the label is hidden by default, `hideLabel` when it's shown. Uncontrolled starting values are `default…` (`defaultOpen`, `defaultValue`).
- **Values that answer a question**, in returned state rather than props, use `is` / `has` / `can`: `isDirty`, `isPending`, `hasNextPage`.
- **Visible text and accessible names** end in `Label` (`resetLabel`, `rangeLabel`); a group of them is a `labels` object.
- **CSS variables**: ramps are `--color-<family>-<step>` (`--color-primary-500`, `--color-base-500`); roles are plain words (`--accent`, `--bg`, `--text`, `--border`), text on a filled role is `--on-<role>`, tones run `--<tone>`, `-strong` (a darker fill, as on hover), `-soft` (a tint) and `-text` (text on the tint or the page, never `-strong`); theme seeds are plain words (`--radius`, `--type-ratio`, and `--density`, the spacing unit inside Adire's components (`[data-slot] { --spacing: var(--density) }` in `base.css`), so an app's own classes keep Tailwind's `--spacing`).
- **`data-*` attributes**: every component names its root `data-slot="<component>"` (kebab-case export name) and its parts `<component>-<part>` (`card-header`, `input-label`), on the element that takes its `className` and props; a nested Adire component keeps its own slot. `tests/slots.test.ts` checks every exported component. `data-state` for part state is not used yet.

Import order: React first, then external packages, then internal aliases (`@/lib/…`, `@ui/…`), then relative.

## Styling

- Tailwind CSS v4. Style with tokens only — colors, radii, spacing, shadows and durations come from the theme through utilities like `bg-accent` and `rounded-md`, never raw values.
- Class names must be written out in full: `"rounded-md"` compiles, `` `rounded-${size}` `` does not. Put per-size or per-variant class maps in `registry/lib/scales.ts` when more than one component uses them.
- Themes live in `registry/styles/themes/`; `template.css` is the grayscale starting point for a new one. Every theme declares every variable in `registry/styles/theme-variables.json`, which `pnpm build` generates from the themes and the styles install, so `adire check` matches the installed version.
- Dark mode is attribute-based (`data-mode`), set by `ThemeScript` before first paint, and written as selector blocks: a dark block, its system-dark copy, and the same for high contrast. Don't convert the themes to `light-dark()` — it was ruled out for browser support on 21 December 2026; the data and when to revisit are in #9.
- Consumers never edit Adire's CSS. Their own stylesheet (no item installs it) imports Tailwind, then `adire/styles.css` — `adire init` adds that one line, once, right after Tailwind — then their `overrides.css`. Each theme item ships only its theme file; one line in `styles.css` names the active theme, and the CLI sets it from `adire.json` whenever it writes that file. Don't ship an `overrides.css`, and never target the app's stylesheet with a file.

## Routing

None — the library ships no routes. `Link` renders a plain `<a>` unless the app wraps it in `LinkProvider` with its router's link; routers that take `to` (React Router, TanStack) need a small adapter.

## Data Fetching

None — components take data through props. The data components report paging through callbacks and `href`; the app fetches.

## Mutations

None.

## Caching

None.

## Brand & Voice

- The name comes from adire, the Yoruba indigo resist-dyed cloth; story and doc copy is written in that world (dyers, cloth, patterns, markets), never in the wording of any app that consumes Adire.
- Sentence case everywhere. Plain, direct copy; no marketing adjectives.
- Palette and fonts come from the themes and tokens (see Styling).

## SEO

None — a component library.

## Auth & RBAC

None.

## Security

Client-only library. No secrets, no network calls, no `dangerouslySetInnerHTML` outside `ThemeScript`'s fixed inline script. The CLI makes network calls only to fetch registry files, from the registry address it was given.

## Backend / API

None — frontend-only.

## Data Store (Firebase / other)

The library has no data store. It does carry a second, separate registry for Firebase apps, and that registry must stay in step with the library.

- **What it is**: `@adire-firebase`, cursor-paged twins of `data-table`, `data-grid`, `pagination` and `paged-shared` (plus their `-story` items), for lists paged by Firestore cursor: Previous and Next, no page numbers.
- **Where it lives**: the manifest is `registry-firebase/registry.json` (with its own `registry-firebase/README.md`). `pnpm build` builds it into `r/firebase/`. The sources sit in `registry/components/` with a `-firebase` suffix: `data-table-firebase.tsx`, `data-grid-firebase.tsx`, `pagination-firebase.tsx`, `paged-firebase-shared.tsx`, and their `.stories.tsx`. Item names drop the suffix (`@adire-firebase/data-table`); the files keep it, in the repo and when installed (`data-table-firebase.tsx`), because they import each other by those names. Apps import them by those names too.
- **Keep it in sync — every change, both ways.** Any change to `data-table`, `data-grid`, `pagination` or `paged-shared`, or to their stories, is made to the `-firebase` twin in the same commit, and vice versa. They are separate near-copies on purpose; nothing else keeps them aligned. `pagination-firebase` is a rewrite, not a copy, so mirror its behavior, not its lines.
- **Dependencies**: Firebase items take shared pieces from `@adire/…` (`cn`, `scales`, `checkbox`…), and never depend on the regular `data-table`, `data-grid`, `pagination` or `paged-shared` — an app would get two tables or two pagers. `tests/registry.test.ts` fails if either registry ships a file twice, if this dependency appears, or if any import (stories included) names a file nothing installs.
- **Keep it out of the library**: don't mention Firebase in `README.md`, `CONTRIBUTING.md` or `docs/`. It is not part of Adire UI; only `registry-firebase/README.md` documents it. Update that README when the twins change in a way a user would notice.

## Monorepo / Workspace

A pnpm workspace of two: the registry at the root (listed as `"."` in `pnpm-workspace.yaml` so Changesets versions it) and the CLI in `cli/` (`pnpm --filter adire build`). The root `typecheck` covers both; Vitest runs the CLI tests as the `cli` project.

## CI/CD & Deploy

- **`.github/workflows/ci.yml`** — on every PR and push to `main`: `pnpm verify` (with Playwright's Chromium for the story tests), then fails if `r/` or `tokens/` differ from the build.
- **`.github/workflows/pr-title.yml`** — a PR title must be a Conventional Commit, because a squash merge makes it the commit message.
- **`.github/workflows/release.yml`** — on every push to `main`, Changesets opens a "chore(release): version packages" PR from the pending `.changeset/*.md` notes; merging it bumps each package's version and `CHANGELOG.md` and tags it. Two packages, versioned separately from `0.1.0`: the components (`adire-ui`, private, tagged `adire-ui@x.y.z`) and the CLI (`adire`, also published to npm through Trusted Publishing). A PR that changes `registry/`, `registry.json`, `registry-firebase/` or `cli/src/` needs a changeset (`pnpm changeset`), which CI's `changeset` job checks. Config in `.changeset/config.json`.
- No deploy yet. Until launch the registry is served from this machine: `pnpm serve:registry` serves `r/` at `http://127.0.0.1:8765/r`, and installs point at it with `ADIRE_REGISTRY=http://127.0.0.1:8765/r` or `--registry` (`adire init` records the address in `adire.json`). The CLI's default address, `raw.githubusercontent.com/Timonwa/adire-ui/main/r`, works once the repo is public, until Adire's site serves releases. `r/` must be rebuilt and committed with every change that affects it. `vercel.json` deploys Storybook, and its `ignoreCommand` skips the build when a commit changes nothing Storybook is built from (`registry/`, `.storybook/`, the Storybook theme script, `package.json`, the lockfile or `vercel.json`).

## Env Vars & Config

**Secrets** — None. `ADIRE_REGISTRY` points the CLI at another registry, such as the local one before launch.

**Per-tier constants** — None.

## i18n

None — components take their text as props; stories hold the only copy.

## Testing & Stories

- **Tests** — `tests/` checks the registry contracts (every file shipped, dependencies resolve, `styles.css` imports only what installs beside it, each theme ships only its own file, no item installs the app's stylesheet), stories, themes, tokens, and that every themed class exists in compiled CSS. Components with logic get a `.test.ts` beside them. Prove behavior with negative checks too, so a broken component can't pass.
- **Storybook** — CSF3 + TS (`satisfies Meta<…>`, `type Story = StoryObj<typeof meta>`), with `component` and `argTypes`. Titles are `Base/<Group>/<Name>` or `Components/<Group>/<Name>` (Disclosure, Display, Feedback, Forms, Navigation, Overlay). The first story is `Default`; every story has a doc comment. Variation stories go above the `Accessibility` divider, `play`-only behavior stories below. Use the `scales.ts` ladders (`SIZES`, `TONES`, `RADIUS_STEPS`) instead of writing steps out. A component's story and its `-story` registry item ship in the same change. See `storybook-setup` / `storybook-story-writing`.

## Commit Messages

Conventional Commits:

```txt
type(scope): subject
```

- **Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- **Scopes**: the component or area — `tabs`, `modal`, `data-table`, `registry`, `themes`, `stories`, `docs`
- Subject: lowercase, imperative, no trailing period, ≤ 100 chars
- A few commits per change, each one purpose (about three for a change across many files), never one per component. A component's file, story and registry entries stay together, and one file's changes never split across commits.
- Rebuilt `r/` files go in the commit that caused them, or in a `build: regenerate the registry` commit.
- Stage the group and show it for review before committing; commit only on an explicit yes for that group. Via the `stage-commit` skill.

## PR Guidelines

- Title follows conventional-commit format
- PR template: `.github/pull_request_template.md`
- Run `pnpm verify` before submitting

## Boundaries

### Never

- Commit or push without explicit permission
- Commit secrets, `.env*`, or service-account keys
- Delete or disable failing tests — fix them
- Push directly to protected branches
- Hand-edit the lockfile; use `pnpm install` (not a different package manager)
- Disable TypeScript strict mode or linter rules
- Remove existing comments unless factually wrong
- Hand-edit `r/` or `tokens/` — run `pnpm build`
- Assume Next.js (or any framework) in code, comments, registry descriptions or docs — give the general case, with a framework only as an example
- Mention Firebase in the library's README, CONTRIBUTING or docs

### Always

- Run `pnpm verify` before committing
- Mirror data-table / data-grid / pagination / paged-shared changes in their `-firebase` twins (see Data Store)
- Add `"use client"` only for hooks, context, browser APIs, or an always-rendered event handler; leave it off when a server page must pass a function prop (e.g. `Pagination`'s `href`)
- Export every type an exported component, prop type or function uses, and name every word-set prop type
- Build for keyboard and screen readers first: native `button` / `a` / `input`, nothing shown by color alone
- Comment the non-obvious why only, in one line by default

## Documentation

User guides live in `docs/`, starting at [docs/index.md](docs/index.md): getting started, components, theming. Contributor rules are in [CONTRIBUTING.md](CONTRIBUTING.md). The Firebase registry is documented only in [registry-firebase/README.md](registry-firebase/README.md). Docs hold project facts only; generic standards are linked to their skill, not restated. Procedures for recurring jobs are project skills in [.claude/skills/](.claude/skills/); keep them and this file true with the `adire-agent-files` skill.

## Troubleshooting

- A themed class renders nothing → it was built from a template string; write the class out in full, or add a map to `scales.ts`.
- A `hover:` check passes in a story but the component is broken → synthetic hover doesn't trigger CSS `:hover`; assert on computed styles or class names instead.
- Escape doesn't close a native `<dialog>` in a test → a simulated Escape doesn't fire the native cancel; call the close path directly.
- `pnpm test` fails on themes after editing CSS → run `pnpm build` first so the theme variables and Storybook themes regenerate.
