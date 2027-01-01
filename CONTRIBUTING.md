# Contributing to Adire UI

Thank you for helping. This guide takes you from a fresh clone to an open pull request. To use Adire UI in an app, read the [docs](https://www.adire-ui.com/docs) instead.

Open an issue before a large change, such as a new component or a renamed prop, so the approach is agreed first. A typo or a clear bug can go straight to a pull request. Report a security problem privately, as [SECURITY.md](SECURITY.md) describes.

- [Set up the repository](#set-up-the-repository)
- [Find your way around](#find-your-way-around)
- [Run the checks](#run-the-checks)
- [Add or change a component](#add-or-change-a-component)
- [Write the stories](#write-the-stories)
- [Check accessibility](#check-accessibility)
- [Change a theme](#change-a-theme)
- [Change the CLI](#change-the-cli)
- [Write a docs page](#write-a-docs-page)
- [Add a changeset](#add-a-changeset)
- [Open a pull request](#open-a-pull-request)

## Set up the repository

You need Node.js 22 or later; CI uses the version in `.nvmrc`. Corepack installs the right version of pnpm.

```bash
corepack enable
pnpm install
pnpm storybook
```

Storybook opens at `http://localhost:6006` with every component. Run every command in this guide from the repo root unless it says otherwise.

## Find your way around

| To change                    | Look in                                                  |
| ---------------------------- | -------------------------------------------------------- |
| A component and its stories  | `packages/registry/src/`                                 |
| A style or a theme           | `packages/registry/styles/`, `packages/registry/themes/` |
| The CLI, `npx adire-ui`      | `packages/cli/`                                          |
| The website                  | `apps/site/`                                             |
| A docs page                  | `apps/site/content/docs/`                                |
| Storybook and its test setup | `apps/storybook/`                                        |

The website, Storybook, the CLI, and each package have a README that says what it is and how to run it.

[AGENTS.md](AGENTS.md) holds the project's conventions, such as how props, types, and CSS variables are named. It's written for coding agents, and the rules are the same for people.

`pnpm build` writes some files in `packages/registry/`: `r/`, `tokens/`, and `src/css/themes/`. Don't edit them by hand. Rebuild, and commit the result with the change that caused it.

## Run the checks

Before every commit, run the fast checks and the tests for what you changed:

```bash
pnpm check:quick
```

It checks formatting, lint, and types, and `pnpm format` fixes the formatting. It also runs when you push.

`pnpm verify` runs everything: those checks, the build, and every test. It takes a while, and CI runs the same on your pull request for the parts your change affects, so you don't have to run it first.

To run one component's stories while you work on it:

```bash
cd apps/storybook
pnpm exec vitest run --project storybook ../../packages/registry/src/base/switch.stories.tsx
```

## Add or change a component

First, pick its folder in `packages/registry/src/`:

- **`base/`** is for a single element, such as a button, an input, or an avatar.
- **`composites/`** is for anything put together from other components, such as a dialog, a search field, or a data table.

There's one small exception: a component that only sets several of the same base component side by side, such as AvatarGroup, stays in `base/` next to it. If it combines different components, it's a composite. If you're not sure, ask in your issue.

Then build it:

1. Write the file in kebab-case, such as `search-input.tsx`. Put `data-slot="search-input"` on the root and `data-slot="search-input-<part>"` on each part.
2. Write its stories beside it, in `search-input.stories.tsx`.
3. Add a screen-reader test in `apps/storybook/tests/screen-reader/`, copying a similar component's.
4. Add an item to `packages/registry/registry.json` with its `name`, `type`, `title`, `description`, and `files`, copying an existing one. Leave out `registryDependencies` and the `-story` item, because the build writes both.
5. If you changed `data-table`, `card-grid`, `pagination`, or `paging`, make the same change in its Firebase copy, such as `data-table-firebase.tsx`. [The Firebase README](packages/registry/firebase/README.md#keep-the-firebase-versions-in-step) says why and how.
6. Run `pnpm build`, then `pnpm --filter adire-ui-registry test`. Those tests catch a missing dependency, type, or `data-slot`, and a class that doesn't exist.
7. Write or update its docs page.

A reviewer also looks for what the tests can't see:

- Styles use theme tokens (`bg-accent`, `rounded-md`), never raw colors or sizes.
- Class names are written out in full, because Tailwind CSS can't find `` `rounded-${size}` ``.
- Buttons, links, and inputs are the browser's own elements, and nothing is shown by color alone.
- `"use client"` is there only when the component needs the browser.
- Nothing assumes one framework.

## Write the stories

Keep Storybook open while you work, with `pnpm storybook`. It's the main place to try your component, and it updates as you save. For each story:

- Look at it in light and dark, and in both directions, with the switches in the toolbar.
- Click everything, then do the same with only the keyboard.
- Open what opens, such as a dialog, a menu, or a tooltip.
- Change its props in the Controls panel.

`packages/registry/src/base/button.stories.tsx` is a complete example to copy. The rules are:

- The first story is `Default`, with the least code the component needs. Each of the others shows one option or state.
- Every story has a doc comment, which Storybook shows as its description.
- Stories to look at never have a `play` function. Put each test in a story of its own after them, with `tags: ["behavior", "!autodocs"]`. To see those in Storybook, pick the `behavior` tag in the sidebar's filter.
- For a new component and for a change alike, write a test only for a break you couldn't see by looking, in code this repo wrote, such as its keyboard handling, focus, screen reader text, and forms.
- Sample text comes from the world of adire cloth: dyers, patterns, markets.

## Check accessibility

Every story is checked against WCAG 2.2 AA in several passes, such as dark, right-to-left, and forced colors. To run one component in one pass, name the pass:

```bash
cd apps/storybook
ADIRE_UI_PASS=rtl pnpm exec vitest run --project storybook ../../packages/registry/src/base/switch.stories.tsx
```

The names are in `apps/storybook/.storybook/passes.ts`. The `rtl` pass runs every story right to left, so add a `RightToLeft` story only when your own code does the flipping, such as placing a panel.

When your component works in Storybook, two last checks cover what Storybook's toolbar can't show you: every mode side by side, and what a screen reader says. Run them before you open the pull request if you changed how a component looks or behaves. These examples use `button`; put your component's name in its place.

Both checks read a built copy of Storybook, so build it first:

```bash
pnpm build-storybook
```

**Look at it in each mode.** This takes a screenshot of each of the component's stories in light, dark, high contrast light, high contrast dark, forced colors, right-to-left, and the Compact style:

```bash
pnpm --filter @adire-ui/storybook gallery button
```

It usually takes about a minute, then opens a page in your browser with every screenshot on it. If the page doesn't open, use the link the command prints. Each mode says what to look for. Forced colors is what people see when they replace every website's colors with their own, as Windows contrast themes do.

The screenshots show each story as it first opens, so a closed dialog, menu, or tooltip shows only its button. Check those open in Storybook.

**Listen to it with VoiceOver**, on a Mac. The first command is needed only once:

```bash
npx @guidepup/setup
pnpm --filter @adire-ui/storybook screen-reader voiceover button
```

VoiceOver speaks and takes over the keyboard until it finishes. Then it prints a link to everything it said.

To check every component, such as after a change to a style, write `all` instead of a name. That takes a long time, over half an hour for the screenshots.

## Change a theme

Each theme is a style from `packages/registry/styles/` with the colors and fonts in `packages/registry/themes/`.

- **To change a style**, such as its corners or spacing, edit its file in `styles/`.
- **To change or add a theme**, make it in the theme builder (`pnpm dev:site`, then `http://localhost:3000/builder`), not by hand. Each theme's header names the builder preset it came from, and a test fails when the two don't match.

The steps, from the preset to the finished file, are in [the theme skill](.claude/skills/adire-ui-theme/SKILL.md). Afterward, run `pnpm build` and `pnpm check:theme`, which checks every color pair's contrast.

## Change the CLI

Run the CLI's tests with `pnpm --filter adire-ui test`. Then try your change in a scratch app outside this repo, because the published CLI installs from the latest release, not from your clone:

1. In the repo, build everything with `pnpm build`.
2. Serve your copy of the components with `pnpm serve:registry`, and leave it running.
3. In the scratch app, run your build of the CLI. Replace `<path-to-adire-ui>` with the path to your clone:

   ```bash
   node <path-to-adire-ui>/packages/cli/dist/index.js init --registry http://127.0.0.1:8765/r
   ```

`init` saves that address in the app's `adire-ui.json`, so later commands read your copy too. Follow the same steps to try a component in a real app.

`pnpm test:samples vite` does this for you in a small Vite app. There's one app for each setup that Adire UI supports, and [their README](packages/cli/sample-apps/README.md) lists them and says how to open one in your browser. Leave out the name to run them all.

## Write a docs page

Each page is an MDX file in `apps/site/content/docs/`. Run `pnpm dev:site` and read your page at `http://localhost:3000`.

[The docs skill](.claude/skills/adire-ui-docs/SKILL.md) has the outline of a component page and the writing rules. Three matter most:

- Take every prop, default, and command from the code, not from another page.
- Write in plain American English, with short sentences.
- Write a live example as a ` ```tsx preview ` block: a whole file, with its imports and an `export default` component.

## Add a changeset

A changeset is a short release note. Your pull request needs one when it changes what people get from `packages/registry/` or `packages/cli/src/`:

```bash
pnpm changeset
```

1. Pick the package: `adire-ui-registry` for components, styles, and themes, or `adire-ui` for the CLI.
2. Pick patch for a fix, minor for a feature, or major for a breaking change. While a package is below 1.0, a breaking change is minor, because npm treats each 0.x version as a breaking one.
3. Write one line on what changed for someone using Adire UI.

If nothing changes for them, such as an edit to a code comment, run `pnpm changeset --empty`.

Your change reaches apps in the next release, not when it merges.

## Open a pull request

1. Branch from an up-to-date `main`, and name the branch `type/short-description`, such as `fix/modal-focus`.
2. Write each commit message as a [Conventional Commit](https://www.conventionalcommits.org/), such as `fix(modal): return focus to the button that opened it`. Start with a lowercase verb, and leave off the period.
3. Open the pull request from the template and work through its checklist. Its title follows the same format as a commit message.

Pull requests merge with a merge commit, so your commits reach `main` as you wrote them.
