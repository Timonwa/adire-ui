# adire

## 0.1.0

### Minor Changes

- [#140](https://github.com/Timonwa/adire-ui/pull/140) [`4999870`](https://github.com/Timonwa/adire-ui/commit/4999870bbb3493f06974876f9d06119e6e2c9d08) Thanks [@Timonwa](https://github.com/Timonwa)! - The CLI installs from the newest release tag instead of the release branch: each command asks GitHub for the newest `adire-ui@x.y.z` tag once and reads the registry there, so you only ever get released code. When GitHub can't be reached or its rate limit is hit, the command stops and says so; pass `--registry` or set `ADIRE_REGISTRY` to read another copy of the registry.

- [#122](https://github.com/Timonwa/adire-ui/pull/122) [`5d8631f`](https://github.com/Timonwa/adire-ui/commit/5d8631f8f2dce91323fea168d5331502d8fddb31) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `adire update`, which brings installed items to Adire's latest version and merges the new version into files you've edited. `adire.json` now records a hash of each file Adire wrote, so `remove` works for an item Adire no longer ships, `update` deletes files an item no longer ships unless you edited them or your code still imports them, and `list` names leftover files. `add` only creates missing files. In a pnpm workspace, `add` installs packages the workspace's catalog versions as `catalog:`.

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`eec3caa`](https://github.com/Timonwa/adire-ui/commit/eec3caa4e4c5def44b450b285698cb5e6132063f) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire check contrast` measures the color pairs components paint inside fields, menus, selected rows and bar tracks. `adire init --preset` and `adire theme` run it on the theme they install and list any failing pair as a warning; the theme still installs. Themes from a preset meet the new pairs in every mode. The measurement is importable as `adire/contrast` for tools that check a theme as CSS text.

- [#133](https://github.com/Timonwa/adire-ui/pull/133) [`b371cef`](https://github.com/Timonwa/adire-ui/commit/b371cefb6b9662631b3c7de9deae713ff163b84f) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `adire tokens`, which writes a theme as Figma variables: one file per mode (light, dark, and each in high contrast) that Figma's variables import turns into a collection with a mode per file.

- [#126](https://github.com/Timonwa/adire-ui/pull/126) [`853e14f`](https://github.com/Timonwa/adire-ui/commit/853e14fddaa818cf644fec23c436aa526f9ff618) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire mcp` runs Adire's MCP server, so an AI coding tool can look up the components, each prop with its allowed values and default, the examples, and your theme's tokens. `adire init` adds it to `.mcp.json`, `.cursor/mcp.json` or `.vscode/mcp.json` for each of Claude Code, Cursor and VS Code the project already uses. The registry now ships each item's props and stories in `r/docs/` for the server to read.

- [#93](https://github.com/Timonwa/adire-ui/pull/93) [`0e97d29`](https://github.com/Timonwa/adire-ui/commit/0e97d29ff4ed51c619466e589701e131af7520bd) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

  - `npx adire init` installs the default theme: the Soft style in gray colors.
  - `npx adire init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. Add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to apply only those parts to the theme you already have.
  - Your theme file is yours to edit; Adire never overwrites a theme file you've changed unless you pass `--overwrite`.

### Patch Changes

- [#119](https://github.com/Timonwa/adire-ui/pull/119) [`14f7d8e`](https://github.com/Timonwa/adire-ui/commit/14f7d8e9ebdde47bf28affbab29f16a8533345e5) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire check` names the `css` item when `theme-variables.json` is missing, and `init` in a TanStack Start app without Tailwind adds Tailwind to the stylesheet the root route loads with `?url`, or imports a new one by its path from that route.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`4e7e367`](https://github.com/Timonwa/adire-ui/commit/4e7e367a263a2398c1e232ba665ffb5fb2698fa8) Thanks [@Timonwa](https://github.com/Timonwa)! - The contrast check's measuring code now lives in its own module with no Node imports, so the website's theme builder runs the same check as `npx adire check contrast`.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`53a01b6`](https://github.com/Timonwa/adire-ui/commit/53a01b6eade2f639868eef0f4ab05c40afe222a5) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's colors are now the theme builder's Cyan, Yellow and Slate, on the same Soft style, and `adire init` describes it that way.

- [`bc5c6fa`](https://github.com/Timonwa/adire-ui/commit/bc5c6fa2f7d6cf29a3cb7ec2c11f14c43105dfd9) Thanks [@Timonwa](https://github.com/Timonwa)! - `adire theme <name>` installs any theme Adire ships before switching to it, and `adire theme` lists the installed themes apart from the ones still to install. `init` installs the default theme without asking which one; pass `--theme <name>` to start on another. A theme written from a preset with `init --preset` now keeps `color-scheme` in light and dark, so native controls such as scrollbars and date pickers follow the mode. Its fonts are written the way Adire's themes write them: the app's `--font-family` first, and headings falling back to the app's body font before the preset's heading stack. The system font stack is the full one the default theme uses, and a custom font falls back to it.
