# AGENTS.md: Adire UI

Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look. Its CLI, `npx adire-ui`, copies components into an app and records the setup in `adire-ui.json`.

This file holds the rules for the whole repo. Each package and app has a short `AGENTS.md` with what's particular to it, and each skill in `.claude/skills/` has the steps for one job.

## Commands

The repo is a pnpm workspace run through Turborepo, on the Node.js version in `.nvmrc`. Run these from the root:

```bash
pnpm install          # install dependencies
pnpm storybook        # every component at localhost:6006
pnpm dev:site         # the website at localhost:3000
pnpm build            # the CLI, the registry's built files, then the website
pnpm format           # Prettier, writing the fixes
pnpm check:quick      # formatting, lint, and types
pnpm check:css        # compile the stylesheets and every theme
pnpm check:theme      # every theme's variables and contrast
pnpm test             # every test, then every story in every pass
pnpm test:passes rtl  # the stories in the passes named
pnpm test:samples     # the built CLI in a real app of each kind
pnpm verify           # every check, the build, and the tests
pnpm serve:registry   # serve packages/registry/r at http://127.0.0.1:8765/r
pnpm check:docs       # components with no docs page (report only)
pnpm check:twins      # doc comments that differ between Firebase twins (report only)
pnpm changeset        # add a release note
```

Before every commit, run `pnpm check:quick` and the tests for what you changed, such as one component's stories. CI runs the full set.

## Structure

```text
packages/registry/           the components, styles, and themes (adire-ui-registry)
  src/base/                  components that render one element
  src/composites/            components built from base
  src/lib/                   hooks, helpers, and the shared word sets and class maps (scales.ts)
  src/css/                   Adire UI's stylesheets
  src/css/themes/            the finished themes, written by pnpm build; don't edit
  styles/                    each style: corners, spacing, type, shadows, and motion; edit here
  themes/                    each theme's colors and fonts; edit here
  registry.json              the manifest: every item the CLI can install
  firebase/                  the manifest of the Firebase twins
  r/, tokens/                what the CLI and Figma read, written by pnpm build; don't edit
packages/cli/                the CLI (adire-ui on npm)
packages/brand/              the logo and icon
packages/typescript-config/  the tsconfig presets
apps/site/                   the website and its docs pages
apps/storybook/              Storybook, and the browser and screen-reader tests
.claude/skills/              one skill per recurring job
```

- Anything put together from other components is a composite. The one exception is a component that only sets several of the same base component side by side, such as `AvatarGroup`, which stays in base.
- A base file never imports from `src/composites/`, so adding a button never brings in a table.
- Files are kebab-case and flat in their tier, each with its story beside it.
- A file in `src/composites/` that isn't a component of its own, such as a `*-shared.tsx` internal, is marked `"meta": { "support": true }` in the manifest.
- A file installs by its folder (`targetFor` in `packages/cli/src/install.ts`), and the CLI rewrites `@/ui/…` and `@/lib/utils/…` to the app's aliases. Import through those aliases, never a relative path.
- `blocks` (page sections) and `templates` (whole pages) are names kept for later tiers. Don't use them for anything else.

## Skills

Open the skill for the job before you start it:

| Skill                    | Use it to                                                        |
| ------------------------ | ---------------------------------------------------------------- |
| `adire-ui-components`    | build, change, or rename a component, hook, or helper            |
| `adire-ui-accessibility` | get markup, keyboard, focus, contrast, and announcements right   |
| `adire-ui-stories`       | write or fix stories and tests                                   |
| `adire-ui-theme`         | change a style, theme, or token, or add a theme                  |
| `adire-ui-cli`           | change the CLI and test it in real apps                          |
| `adire-ui-docs`          | write docs, READMEs, comments, changesets, and these agent files |

## Code

- Adire UI works in any React setup. In code, comments, and docs, a framework appears only as one example beside the general case.
- Components are server-safe. Add `"use client"` only for a hook, context, a browser API, or an event handler that's always rendered.
- Every component takes a `ref`, and every type an exported component, prop, or function uses is exported.
- Build for the keyboard and screen readers first: native `button`, `a`, and `input`, and nothing shown by color alone. The target is WCAG 2.2 AA as written, nothing stricter.
- A custom form control with a `name` submits through a hidden native element, so it works in any form setup.
- Components make no network calls. `dangerouslySetInnerHTML` appears only in `ThemeModeScript`.
- Code that the React Compiler skips fails a test. Rewrite the code; never suppress the rule.
- A hook takes what it acts on first and everything optional in a trailing options object.
- Before adding a dependency to a component, check whether a small helper in `src/lib/` would do, because every dependency is installed in every app that uses the component. If you copy code from another package, name it in a one-line comment.
- A dependency that more than one package uses is versioned once, in the `catalog` in `pnpm-workspace.yaml`.
- A code comment gives a reason the code can't show. Keep it to one line where you can, and leave it out when there's no such reason.
- Every exported component, prop, type, constant, and function has a doc comment (`/** … */`), because the website's tables and the MCP server show it. Say what it's for, and add `@default` when the default is set outside the component's own destructuring.

## Naming

- Props types end in `Props`. A prop that takes a fixed set of words has an exported PascalCase type and an `UPPER_SNAKE_CASE` constant (`Size`, `SIZES`).
- A callback is `on` plus what happened (`onClose`). One that reports a new value is `onValueChange(value)`, and opening and closing is `onOpenChange(open)`. `onChange` stays only where a native element passes its event through.
- Boolean props are bare words (`disabled`, `striped`). One that shows or hides a part names the change from its default: `showLabel` or `hideLabel`. Uncontrolled starting values begin with `default`.
- Returned state that answers a question starts with `is`, `has`, or `can`.
- Visible text and accessible names end in `Label`; a group of them is a `labels` object.
- A component's root is `data-slot="<kebab-case export name>"` and its parts `<component>-<part>`, on the element that takes `className`. A one-line comment above each says what the part is, which the docs page shows.
- "Style" means a look. List the styles in this order: Balanced, Compact and Roomy, Sharp and Soft, Plain and Bold, Crisp and Calm. Call the stylesheets "CSS", never "styles".
- The gray color ramp is `base`, because `neutral` would replace Tailwind CSS's own palette in every app.
- Color roles are plain words (`--accent`, `--bg`), and text on a filled role is `--on-<role>`.

## Styling and themes

- Style with theme tokens through utilities (`bg-accent`, `rounded-md`), never raw values.
- Write class names out in full. Tailwind CSS can't see `` `rounded-${size}` ``.
- A class string or map that several components use goes in `src/lib/scales.ts`.
- Use logical classes (`ps-`, `me-`, `start-`), never left and right ones.
- `--density` sets the spacing inside Adire UI's components, so an app's own classes keep Tailwind CSS's `--spacing`.
- A theme is a style plus colors and fonts. Edit `styles/` and `themes/`; `pnpm build` writes `src/css/themes/`. Each theme's values come from the theme builder preset in its header, never from hand edits.
- Themes load no fonts. Apps bring their own through `--font-family`.
- Modes are set by `data-mode` and written as selector blocks. Don't convert them to `light-dark()`: Tailwind CSS v4 supports browsers that don't have it (#9).

## Stories and tests

- The first story is `Default`, with the least code the component needs. Each of the others shows one option or state, and every story has a doc comment.
- A story that people look at has no `play` function. Tests go in stories of their own after them, tagged `["behavior", "!autodocs"]`.
- For new code and for changes alike, write a test only when our own code could break in a way nobody would see and no other test would catch: our keyboard code, focus, screen readers, forms, or a bug that could come back unnoticed. Never test a look, the browser's own behavior, or a prop passed along. Check that it fails when the behavior breaks.
- Axe checks every story in every pass in `apps/storybook/.storybook/passes.ts`. An assertion that can't hold in one pass checks what does hold there, with a comment.
- Every story file has a screen-reader test in `apps/storybook/tests/screen-reader/`. A component gets a `RightToLeft` story, always last, only where our own code does the flipping and no other test checks it.

## Firebase twins

`@adire-ui-firebase` is a second registry, for apps that page by Firestore cursor. It holds twins of `data-table`, `card-grid`, `pagination`, and `paging`, in `src/composites/` with a `-firebase` suffix.

- A change to one of the four, or to its stories, goes into its twin in the same commit, in both directions. `pagination-firebase` is a rewrite, so mirror its behavior, not its lines.
- A Firebase item never depends on the regular four.
- People who use Adire UI read about Firebase only in `packages/registry/firebase/README.md` and the unlisted pages in `apps/site/content/docs/firebase/`. Contributors also meet it in `CONTRIBUTING.md` and the pull request template. Name it nowhere else.

## Copy and Markdown

- Follow `.claude/skills/adire-ui-docs/references/voice.md` for every word a person reads, the CLI's messages included.
- Write American English, in sentence case, with the Oxford comma.
- The name is Adire UI in text and `adire-ui` in code, never "Adire" alone. Write other tools' names as they do: Next.js, Tailwind CSS, Node.js.
- Never mention other component libraries or any private project.
- Examples come from the world of adire cloth (dyers, patterns, markets), and the people in them have African names.
- Never hard-wrap Markdown: one line per paragraph or list item.
- Describe how things work now, with no counts that grow and no words that expire ("currently", "yet").
- A change to a component covers its text in the same pull request: docs page, doc comments, `argTypes`, `registry.json` description, and `FEATURES.md` or `README.md` where they describe it.

## Workflow

- Branch from `main` as `type/short-description`.
- Commits and pull request titles are Conventional Commits: `type(scope): subject`, lowercase and imperative, 100 characters or fewer.
- Group a change into a few commits by purpose, never one per component. Keep each file whole in one commit, and a component with its story and registry entry.
- Stage, commit, push, or open a pull request only when the person you work for asks.
- After a change in `packages/registry/` or the CLI, run `pnpm build` and commit the rebuilt files with it. CI fails when they differ.
- A change to what users get from `packages/registry/` or `packages/cli/src/` needs a changeset (`pnpm changeset`). Use patch for a fix, minor for a feature, and major for a breaking change, or minor while the package is below 1.0. `pnpm changeset --empty` covers an internal change.
- Pull requests merge with a merge commit, never squashed or rebased.
- Merging the "version packages" pull request publishes a release, so only a maintainer decides when. The CLI installs from the newest `adire-ui-registry@x.y.z` tag, so a merge to `main` alone reaches no app.

## Never

- Push to `main`.
- Edit built files by hand: `r/`, `tokens/`, and `src/css/themes/` in `packages/registry/`, a manifest item's `registryDependencies`, any `-story` item, or `pnpm-lock.yaml`.
- Delete, skip, or weaken a failing test, or turn off a check or a strict TypeScript setting.
- Add a runtime dependency to the CLI.
- Use a package manager other than pnpm.
- Commit secrets or `.env` files.

## Keeping this file true

- Update this file in the same change as anything that makes it wrong.
- State a rule as it stands. Replace the old one; never add a dated note, a record of a decision, or an account of what changed. Commits hold the history.
- Give a reason only where someone would otherwise undo the rule.
- Leave out what the code already shows. A rule for one folder goes in that folder's `AGENTS.md`, and the steps of a job go in its skill.
