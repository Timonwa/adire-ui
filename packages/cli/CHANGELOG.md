# adire-ui

## 0.1.0

### Minor Changes

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`f219281`](https://github.com/Timonwa/adire-ui/commit/f2192810968ba496039a243a79a2b352b806147c) Thanks [@Timonwa](https://github.com/Timonwa)! - `theme check` names your own stylesheet when it's what makes a theme fail, with the variables it sets over the theme's. It also reads your stylesheet's `prefers-color-scheme: dark` colors as dark ones, and a rule whose last value has no semicolon.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`436a135`](https://github.com/Timonwa/adire-ui/commit/436a135866062222783e6e676143a51b03ee3393) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui add` with no names shows a checklist of the components you don't have yet, where Space picks one and A picks all. `add --all` adds every component.

  - Items download side by side, so adding or updating many takes seconds.
  - A name that doesn't exist gets the closest match, in `add`, `update` and `diff`: `There's no item called "buton". Did you mean button?`
  - A style such as `style-bold` is refused, since a theme brings its own.
  - It counts only what it added, and says what was already installed.
  - `list`, `update` and `remove` stop when the registry can't be read. They used to report the item as gone, and `remove` could delete a file another item still needs.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`a71e8f4`](https://github.com/Timonwa/adire-ui/commit/a71e8f47493c2ea6b7a285deec7b7ff88ca54cc5) Thanks [@Timonwa](https://github.com/Timonwa)! - Each command has its own help (`npx adire-ui add --help`), and stops on an option or a name it doesn't take instead of ignoring it. Messages are shorter, and piping a command's output into one that stops reading, such as `head`, no longer crashes it.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`778035f`](https://github.com/Timonwa/adire-ui/commit/778035fc39b76328adadae292db3d4b017b7cd00) Thanks [@Timonwa](https://github.com/Timonwa)! - `init` sets up apps and monorepos that differ from the starters, and says exactly what to do where it can't edit safely.

  - **Next.js:** it puts ThemeModeScript in every layout that renders `<html>`, such as one per locale or route group, and in `pages/_document` in the Pages Router. It never adds a second PostCSS config.
  - **Vite and Astro:** it adds to the plugins, integrations and `resolve` settings a config already has, follows `index.html` to a renamed entry file, finds an Astro layout whatever its name, and writes the alias for Vite before 8.
  - **Monorepos:** a shared UI package keeps every import your code uses when it gets its first `exports`. An app in a workspace with no shared UI package is set up on its own.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`e2119b6`](https://github.com/Timonwa/adire-ui/commit/e2119b6ac817b7934d58c5ac94e7d08449542347) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui init` sets up more by itself and says what's left:

  - It lists CSS of yours that wins over the theme: variables, page colors or a font outside a layer, plain element rules, a second `dark` variant, and a dark-mode script of your own.
  - `--stylesheet <path>` and `--ui-package <name>` answer its two questions where it can't ask, such as in CI.
  - It stops on a React version below 19.2 and gives the command that updates it.
  - It imports the stylesheet in an Astro app that never loads it, and says so in other apps.
  - Tailwind CSS, its plugins and types go under `devDependencies`.
  - The `ThemeModeScript` import goes before relative imports, in your file's own quotes and semicolons.
  - An alias your app declares in both `package.json` and `tsconfig.json`, such as TanStack Start's `#/`, is the one it uses.

- [#140](https://github.com/Timonwa/adire-ui/pull/140) [`4999870`](https://github.com/Timonwa/adire-ui/commit/4999870bbb3493f06974876f9d06119e6e2c9d08) Thanks [@Timonwa](https://github.com/Timonwa)! - The CLI installs from the newest release tag instead of the release branch: each command asks GitHub for the newest `adire-ui-registry@x.y.z` tag once and reads the registry there, so you only ever get released code. When GitHub can't be reached or its rate limit is hit, the command stops and says so; pass `--registry` or set `ADIRE_UI_REGISTRY` to read another copy of the registry.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`c366330`](https://github.com/Timonwa/adire-ui/commit/c366330b3b7f8ac8002512f7a9f45021b1954bed) Thanks [@Timonwa](https://github.com/Timonwa)! - The CLI no longer loses an edit you made:

  - `init` keeps your changes to `adire-ui-mode.js`, and `list`, `diff` and `update` cover that file.
  - `update <item> --overwrite` replaces only the items you name, not the ones they depend on.
  - `add` no longer takes `--overwrite`. When your own file is in an item's place, it keeps yours, says the item wasn't installed and gives the command that replaces it.
  - `remove --yes` stops without deleting anything when a file has your edits. Pass `--delete-edited` to delete them too.
  - `add` and `update` ask before they change only `adire-ui.json`.
  - `ADIRE_UI_REGISTRY` applies to one run and is never saved. `init --registry` saves a folder relative to `adire-ui.json`.
  - `build` deletes only files its last build wrote, and refuses a folder that holds the manifest or a `package.json`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`9632ebc`](https://github.com/Timonwa/adire-ui/commit/9632ebc31d60ae1791eac42dafca8ab264a74fa7) Thanks [@Timonwa](https://github.com/Timonwa)! - `remove` takes out ThemeModeToggle and ThemeModeProvider like any other component. It names your files that still import what it deletes, says when an item's files are already gone, and keeps a mode script your layout uses.

  - `add` puts the packages an item needs only for development, such as a story's Storybook packages, in `devDependencies`.
  - A package manager's error code no longer reads as a failed install when the packages are in place, as when pnpm skips a build script.
  - The MCP server gives each example as JSX to copy, with the imports and sample data it uses, and says so when it can't reach the registry.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3b92e0d`](https://github.com/Timonwa/adire-ui/commit/3b92e0d7ed08947751d02f8132a98d9786fea188) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui theme` does everything about themes:

  - `theme <name> --preset <code>` writes your own theme from a theme builder preset and switches to it. `--only colors,fonts` takes those parts onto your active theme, `--overwrite` replaces a theme file you already have, and `--no-switch` keeps your active theme.
  - `theme check` checks a theme's variables in light and dark and its contrast together. It takes a theme's name or a file's path, and works on a file outside an app. `theme-variables.json` lists the variables for each.
  - `theme tokens` writes a theme as Figma variables.
  - `init` chooses the first theme only. In an app that's set up, `init --theme` and `init --preset` stop and give the `theme` command to run. `init` also works when the active theme is one you made.
  - A theme written from a preset describes itself, not the default theme, and its header names the preset that writes the whole file, after `--only` too.
  - A bad preset, name or part is reported before anything is downloaded.

- [#122](https://github.com/Timonwa/adire-ui/pull/122) [`5d8631f`](https://github.com/Timonwa/adire-ui/commit/5d8631f8f2dce91323fea168d5331502d8fddb31) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `adire-ui update`, which brings installed items to Adire UI's latest version and merges the new version into files you've edited. `adire-ui.json` now records a hash of each file Adire UI wrote, so `remove` works for an item Adire UI no longer ships, `update` deletes files an item no longer ships unless you edited them or your code still imports them, and `list` names leftover files. `add` only creates missing files. In a pnpm workspace, `add` installs packages the workspace's catalog versions as `catalog:`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`884c688`](https://github.com/Timonwa/adire-ui/commit/884c68881f6e11a0c18a0b46c2fe7d9d5897baa4) Thanks [@Timonwa](https://github.com/Timonwa)! - When npm has a newer version of the CLI, a command asks once whether to use it. A yes updates the copy in your project if you have one, and runs the command with the new version. Your components don't change. It asks npm at most once a day, sends nothing about you or your app, and stays quiet in CI, with `--yes`, for the MCP server and under a coding agent. `--no-update-notice` or `NO_UPDATE_NOTIFIER=1` turns it off.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`569f0c3`](https://github.com/Timonwa/adire-ui/commit/569f0c32edb60bb7d39d55d030a080da9276f8c0) Thanks [@Timonwa](https://github.com/Timonwa)! - Nine components take clearer names. Rename the component, its file and item, its types and constants, and its `data-slot` names in your `overrides.css`:

  - Dialog → AlertDialog (`alert-dialog`), since it asks one question; Modal keeps its name.
  - DataGrid → CardGrid (`card-grid`, and `@adire-ui-firebase/card-grid`), since it lays out cards.
  - FieldGroup → Fieldset (`fieldset`); its label slot is now `fieldset-legend`.
  - DualToggle → ChoiceSwitch (`choice-switch`).
  - IconBadge → IconTile (`icon-tile`).
  - UsageMeter → Meter (`meter`).
  - AnnouncementBanner → Banner (`banner`).
  - ThemeScript → ThemeModeScript (`theme-mode-script`), and ThemeToggle → ThemeModeToggle (`theme-mode-toggle`).

  Beside them, `MODE_KEY` is now `MODE_STORAGE_KEY`, `reflectMode` is now `setModeAttribute`, and `THEME_MODES` and `ResolvedThemeMode` sit beside `ThemeMode` in `theme-mode-script`. The browser-only mode file installs as the `adire-ui-mode` item, which `init` adds for you.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`afc048f`](https://github.com/Timonwa/adire-ui/commit/afc048ff8c092be223d916a44ceea3ca7a34e68b) Thanks [@Timonwa](https://github.com/Timonwa)! - The second tier is renamed from components to composites, since everything Adire UI ships is a component. Composites install into `<ui>/composites/` instead of `<ui>/components/`, and import from `@/ui/composites/<name>`: move your `components` folder in your `ui` folder to `composites` and update the imports. In a workspace UI package, the package's `./components/*` export becomes `./composites/*`. The MCP server's `list_components` reports the tier as `composites`.

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`eec3caa`](https://github.com/Timonwa/adire-ui/commit/eec3caa4e4c5def44b450b285698cb5e6132063f) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire-ui theme check` measures the color pairs components paint inside fields, menus, selected rows and bar tracks. `adire-ui init --preset` and `adire-ui theme` run it on the theme they install and list any failing pair as a warning; the theme still installs. Themes from a preset meet the new pairs in every mode. The measurement is importable as `adire-ui/contrast` for tools that check a theme as CSS text.

- [#178](https://github.com/Timonwa/adire-ui/pull/178) [`6e57712`](https://github.com/Timonwa/adire-ui/commit/6e57712461926b42c256e13a7f3c616f2f54ec86) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui doctor` checks your app's setup and says how to fix what's wrong, such as a stylesheet that isn't imported, a missing file or package, an unfinished merge, colors that are hard to read, or a dark mode script that isn't on the page. It changes nothing.

- [#133](https://github.com/Timonwa/adire-ui/pull/133) [`b371cef`](https://github.com/Timonwa/adire-ui/commit/b371cefb6b9662631b3c7de9deae713ff163b84f) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `adire-ui theme tokens`, which writes a theme as Figma variables: one file per mode (light, dark, and each in high contrast) that Figma's variables import turns into a collection with a mode per file.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`411065d`](https://github.com/Timonwa/adire-ui/commit/411065db9a70337db5f1c491bf74d970fb847432) Thanks [@Timonwa](https://github.com/Timonwa)! - Link's variants are named for what they do: `plain`, the default, takes the look of the text around it, and `underline` is for a link in running text. The `secondary` variant and the `underline` prop are removed, and so are the `--link-secondary` and `--link-secondary-hover` theme variables. For an underline on hover, add `className="hover:underline"` to a `plain` link.

- [#126](https://github.com/Timonwa/adire-ui/pull/126) [`853e14f`](https://github.com/Timonwa/adire-ui/commit/853e14fddaa818cf644fec23c436aa526f9ff618) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui mcp` runs Adire UI's MCP server, so an AI coding tool can work with Adire UI for you. It looks up components by everyday words, each prop with its allowed values and default, the parts you can style, the examples, your theme's tokens, and the docs. It also sets Adire UI up, adds, updates, and removes components, and changes the theme, and shows you the plan before it changes anything. `npx adire-ui mcp add` connects Claude Code, Cursor, or VS Code to it, in the tool's project file, and `init` offers to do it when it finishes. The registry now ships each item's props, parts, and stories in `r/docs/` for the server to read.

- [#160](https://github.com/Timonwa/adire-ui/pull/160) [`cc5b282`](https://github.com/Timonwa/adire-ui/commit/cc5b28295daaf283b0682a0776c607904f735eea) Thanks [@Timonwa](https://github.com/Timonwa)! - Everything is named Adire UI. The CLI is published as `adire-ui` and runs as `npx adire-ui`, its MCP server is `"adire-ui"` in your editor's config, and `ADIRE_REGISTRY` is `ADIRE_UI_REGISTRY`. An app's setup file is `adire-ui.json`, the stylesheets install into an `adire-ui/` folder, the mode script is `adire-ui-mode.js`, and items are named `@adire-ui/<name>` and `@adire-ui-firebase/<name>`. Releases are tagged `adire-ui-registry@<version>`.

- [#176](https://github.com/Timonwa/adire-ui/pull/176) [`d36d3f7`](https://github.com/Timonwa/adire-ui/commit/d36d3f7581525e5c730f8b1772928787e7703950) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme's colors are written in `oklch()`, including those in the theme files the theme builder and the CLI write. Themes made from named colors, such as the default's cyan and yellow, look more vivid on screens that show more colors than sRGB, and the same as before on others. A custom hex code keeps its exact color. Hex colors in your own theme file still work.

  `theme check` reads `oklch()` colors. `theme tokens` writes them in OKLCH with a hex fallback, and its Figma files stay in sRGB.

- [#93](https://github.com/Timonwa/adire-ui/pull/93) [`0e97d29`](https://github.com/Timonwa/adire-ui/commit/0e97d29ff4ed51c619466e589701e131af7520bd) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire UI's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

  - `npx adire-ui init` installs the default theme: the Soft style in gray colors.
  - `npx adire-ui init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. In an app that's already set up, use `npx adire-ui theme <name> --preset <code>`; add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to take only those parts onto the theme you already have.
  - Your theme file is yours to edit; Adire UI never overwrites a theme file you've changed unless you pass `--overwrite`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`9175ef5`](https://github.com/Timonwa/adire-ui/commit/9175ef5cfea3808574784d4fce44f07ab79e90a5) Thanks [@Timonwa](https://github.com/Timonwa)! - Each theme's token file follows the stable W3C Design Tokens format, 2025.10, so tools that read the standard can use it: colors, sizes, durations, shadows, easing curves and gradients are structured values, and every reference names its mode. Where the format holds only part of a value, such as a heading size that follows the window, the CSS is kept beside it.

### Patch Changes

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`78ee728`](https://github.com/Timonwa/adire-ui/commit/78ee7283198e4186896e342e537e7944c77aef30) Thanks [@Timonwa](https://github.com/Timonwa)! - New base components: Kbd, Code, Mark and VisuallyHidden.

  - Kbd draws a key as a keycap, and `label` names a symbol such as ⌘ for screen readers. A `<kbd>` that holds other `<kbd>` elements, a key combination, is no longer drawn as a keycap itself.
  - Code shows a short piece of code in a line of text, in a tinted box or, with `variant="plain"`, in the monospace font alone. Long code wraps.
  - Mark highlights relevant text in the `primary`, `secondary` or `neutral` tint, and in the system's highlight colors in forced colors mode.
  - VisuallyHidden hides content from sight but keeps it for screen readers, and `focusable` shows it while something inside has focus.
  - `adire-ui theme check` also checks a key's text on its keycap (`--heading` on `--surface-raised`).

- [#119](https://github.com/Timonwa/adire-ui/pull/119) [`14f7d8e`](https://github.com/Timonwa/adire-ui/commit/14f7d8e9ebdde47bf28affbab29f16a8533345e5) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire-ui theme check` names the `css` item when `theme-variables.json` is missing, and `init` in a TanStack Start app without Tailwind CSS adds Tailwind CSS to the stylesheet the root route loads with `?url`, or imports a new one by its path from that route.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`4e7e367`](https://github.com/Timonwa/adire-ui/commit/4e7e367a263a2398c1e232ba665ffb5fb2698fa8) Thanks [@Timonwa](https://github.com/Timonwa)! - The contrast check's measuring code now lives in its own module with no Node.js imports, so the website's theme builder runs the same check as `npx adire-ui theme check`.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`53a01b6`](https://github.com/Timonwa/adire-ui/commit/53a01b6eade2f639868eef0f4ab05c40afe222a5) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's colors are now the theme builder's Cyan, Yellow and Slate, on the same Soft style, and `adire-ui init` describes it that way.

- [#162](https://github.com/Timonwa/adire-ui/pull/162) [`f08ac1e`](https://github.com/Timonwa/adire-ui/commit/f08ac1e7a3819028e765cebd61dd69fec52a51f0) Thanks [@Timonwa](https://github.com/Timonwa)! - `init` sets dark mode up in a setup it doesn't recognize, such as an Rsbuild or Webpack app: it copies `adire-ui-mode.js` into `public/` and lists the `<script>` tag to load first in your page's `<head>`. It used to install ThemeModeScript there, which never runs in an app rendered only in the browser. A Vite app with no `index.html` gets the file too.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`111a03c`](https://github.com/Timonwa/adire-ui/commit/111a03c21e35bfc79ea8b47ba6f3423f2e3eb360) Thanks [@Timonwa](https://github.com/Timonwa)! - On a first setup, `init` also lists the colors, corners, text sizes and shadows your stylesheet sets in `@theme`, and a page color set in `@layer base`, when they replace your theme's.

- [#163](https://github.com/Timonwa/adire-ui/pull/163) [`b40edc1`](https://github.com/Timonwa/adire-ui/commit/b40edc14c0085653335f2101ad660a3142f71d45) Thanks [@Timonwa](https://github.com/Timonwa)! - The MCP server's instructions to AI tools say plainly that a component's color, size and corners are set through its props, and name the base stylesheets not to edit: `index.css` and the files beside it in the `adire-ui/` folder.

- [#178](https://github.com/Timonwa/adire-ui/pull/178) [`6e57712`](https://github.com/Timonwa/adire-ui/commit/6e57712461926b42c256e13a7f3c616f2f54ec86) Thanks [@Timonwa](https://github.com/Timonwa)! - A command no longer waits without end when the registry or GitHub doesn't answer. It stops after a minute and says which address it couldn't reach.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`ac14fc2`](https://github.com/Timonwa/adire-ui/commit/ac14fc21fa7e6e8d557fc51780d76d55a05de2a7) Thanks [@Timonwa](https://github.com/Timonwa)! - In a monorepo where several packages have an `adire-ui.json`, every command says to run it inside the one you mean. `update`, `remove`, `list`, `diff` and `theme` crashed there.

- [`bc5c6fa`](https://github.com/Timonwa/adire-ui/commit/bc5c6fa2f7d6cf29a3cb7ec2c11f14c43105dfd9) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire-ui theme <name>` installs any theme Adire UI ships before switching to it, and `adire-ui theme` lists the installed themes apart from the ones still to install. `init` installs the default theme without asking which one; pass `--theme <name>` to start on another. A theme written from a preset with `init --preset` now keeps `color-scheme` in light and dark, so native controls such as scrollbars and date pickers follow the mode. Its fonts are written the way Adire UI's themes write them: the app's `--font-family` first, and headings falling back to the app's body font before the preset's heading stack. The system font stack is the full one the default theme uses, and a custom font falls back to it.
