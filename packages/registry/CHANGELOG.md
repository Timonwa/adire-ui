# adire-ui

## 0.1.0

### Minor Changes

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`06dce62`](https://github.com/Timonwa/adire-ui/commit/06dce6229d76e590ed4533d369d59b89ddba5431) Thanks [@Timonwa](https://github.com/Timonwa)! - Every component now meets WCAG 2.2 AA in light and dark mode, with increased contrast, in forced colors and right to left. Warning fills (progress bars, usage meters, the switch, slider thumbs, tab underlines) use the warning text color, since the yellow can't reach 3:1 against a light track. In every theme Adire ships, high contrast's muted text, placeholders and dark borders are a step stronger; a theme file you've installed is yours and keeps its values, so copy those lines from the shipped theme to take them. Alert and the empty, loading and error states fill in their words after their live region mounts, so screen readers announce them; reinstall them with `npx adire add` to get the new `live-shared` file. Lightbox takes a `labels` prop for its Previous, Next, Close and plugin labels, so an app can translate them. DataTable and DataGrid take an `emptyDescriptionLabel`, announce a page change, and DataTable's list container is a plain `div` rather than a second named landmark. A bare Checkbox, Radio or Switch renders inside a `<label>` that grows its hit area to 24px.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - A closed Accordion item shows a hover, matching Button's variant of the same name: solid darkens to the tone's strong fill, soft takes its tone's hover tint, and outline takes the tone's soft fill. An open item shows none, so the hover can't flicker off as the pointer moves from the header into the text.

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`de4e407`](https://github.com/Timonwa/adire-ui/commit/de4e407aa516705924038b9e1f9f504d252c642d) Thanks [@Timonwa](https://github.com/Timonwa)! - A selected Chip shows a check mark before its words, so its state no longer rests on color. UsageMeter takes `amountLabel` and `overLabel`, and Avatar takes `fallbackLabel`, so an app can translate the words they wrote in English.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`53a01b6`](https://github.com/Timonwa/adire-ui/commit/53a01b6eade2f639868eef0f4ab05c40afe222a5) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's colors are now the theme builder's Cyan, Yellow and Slate, on the same Soft style, and `adire init` describes it that way.

- [#126](https://github.com/Timonwa/adire-ui/pull/126) [`853e14f`](https://github.com/Timonwa/adire-ui/commit/853e14fddaa818cf644fec23c436aa526f9ff618) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire mcp` runs Adire's MCP server, so an AI coding tool can look up the components, each prop with its allowed values and default, the examples, and your theme's tokens. `adire init` adds it to `.mcp.json`, `.cursor/mcp.json` or `.vscode/mcp.json` for each of Claude Code, Cursor and VS Code the project already uses. The registry now ships each item's props and stories in `r/docs/` for the server to read.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`35d8909`](https://github.com/Timonwa/adire-ui/commit/35d89096c56ea539e3c944973966c6d65fa3b432) Thanks [@Timonwa](https://github.com/Timonwa)! - Menu takes a `groupLabel` on its actions: adjacent items with the same `groupLabel` form a named group under a visible heading, which arrow keys and typeahead pass over. ThemeToggle's button takes `showNextMode`, which shows the mode a press switches to, icon and label, and names the button for that action ("Switch to Dark").

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - SegmentedControl, Switch, Badge, Tabs and TabsNav take the look the website's design draws for them.

  - SegmentedControl: the chosen segment sits raised on a white surface on a quiet track, with room around it, and the `tone` colors its text instead of filling the segment. The track no longer draws a ring.
  - Badge: fully round by default (`radius="full"`), with a little less side padding at `md` and more room before the status dot.
  - Tabs and TabsNav: the selected tab's text is the heading color in every tone, and the tone colors only its underline. Selected and unselected tabs share one weight, and `sm` tabs have more room at the sides. Controls passed in `actions` sit at the end of the row with no divider before them.
  - Switch: the track is a solid fill in both states, gray when off and the tone's color when on, and the thumb is a raised white circle that moves to the other side.
  - Button's story has controls for `disabled`, `start` and `end`, and its text reads "Dye the cloth". `href` is left out of the controls. New `Variants` and `Tones` stories show each on its own.

  Run `npx adire add segmented-control switch badge tabs tabs-nav --overwrite` to take the new look. If you edited any of these files, `npx adire diff segmented-control switch badge tabs tabs-nav` shows what changed first.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`d4d2992`](https://github.com/Timonwa/adire-ui/commit/d4d2992bf175744cd58a93e31957a64489ad755a) Thanks [@Timonwa](https://github.com/Timonwa)! - A plain `<input type="range">` fills its track up to the thumb in the accent color. Firefox draws the fill itself; elsewhere, set the value as a percentage on `--fill` (`style={{ "--fill": "40%" }}`), and without it the track shows no fill, as before.

- [`1330b3c`](https://github.com/Timonwa/adire-ui/commit/1330b3cfd3e837c66f244c6d6264ae2e845b475e) Thanks [@Timonwa](https://github.com/Timonwa)! - Adire ships the bloom, ember, lilac, ocean and slate themes beside the default one. `npx adire theme <name>` installs one and makes it active, and `npx adire add theme-<name>` installs its file without switching. Each is a style with its own colors and fonts, generated from a theme builder preset named in its header.

- [#120](https://github.com/Timonwa/adire-ui/pull/120) [`31c6a5e`](https://github.com/Timonwa/adire-ui/commit/31c6a5e8227073972a5c942132bf6c166b5ac4dc) Thanks [@Timonwa](https://github.com/Timonwa)! - `Slider` takes an `end` slot, shown beside its value, for something such as a lock or help button.

- [#117](https://github.com/Timonwa/adire-ui/pull/117) [`61583ee`](https://github.com/Timonwa/adire-ui/commit/61583ee354119953d0e39a40c996d8e5d71e7604) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `Slider`, one value on a track that fills up to the thumb, such as a volume, a radius or an opacity. It's a native range, so the keys, form submission and what a screen reader says come from the browser, and it takes the same `label`, `min`, `max`, `step`, `size`, `tone`, `disabled`, `name` and `formatValue` as `RangeSlider`, with `value` and `onValueChange` or `defaultValue`. `RangeSlider` now reads its track and thumb sizes from the same `SLIDER_SIZES` in `scales`, and a plain range reads its sizes and colors from `--slider-*` variables, with its look unchanged.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`35d8909`](https://github.com/Timonwa/adire-ui/commit/35d89096c56ea539e3c944973966c6d65fa3b432) Thanks [@Timonwa](https://github.com/Timonwa)! - Stepper adds `StepperList` and `StepperItem` for numbered steps that hold any content, such as a how-to's heading, paragraphs, lists and code. Each item numbers itself in a circle joined to the next by a rule, so the parts work as plain children, from MDX too. They carry no progress state; `Stepper` itself is unchanged.

- [#93](https://github.com/Timonwa/adire-ui/pull/93) [`0e97d29`](https://github.com/Timonwa/adire-ui/commit/0e97d29ff4ed51c619466e589701e131af7520bd) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

  - `npx adire init` installs the default theme: the Soft style in gray colors.
  - `npx adire init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. Add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to apply only those parts to the theme you already have.
  - Your theme file is yours to edit; Adire never overwrites a theme file you've changed unless you pass `--overwrite`.

### Patch Changes

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`c93a369`](https://github.com/Timonwa/adire-ui/commit/c93a369b3261362482e2ca7737008dbe248f7457) Thanks [@Timonwa](https://github.com/Timonwa)! - Alert centers its icon and dismiss button on the first line of text, so a one-line alert no longer shows its icon above the words.

- [#137](https://github.com/Timonwa/adire-ui/pull/137) [`f0c297c`](https://github.com/Timonwa/adire-ui/commit/f0c297c926b89e7b88782700dba4cdc4bfc893a4) Thanks [@Timonwa](https://github.com/Timonwa)! - Button's stories show a submit button that reads its form's pending state with `useFormStatus`, and DataTable's show where `className` and `tableClassName` land.

- [#137](https://github.com/Timonwa/adire-ui/pull/137) [`6478d21`](https://github.com/Timonwa/adire-ui/commit/6478d21b42d00fb3a3a3caecad3ee8eef3b26821) Thanks [@Timonwa](https://github.com/Timonwa)! - DataTable, DataTableSkeleton and DataGrid fill their container's width inside a flex layout too, where they used to shrink to their content.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`6f0b0eb`](https://github.com/Timonwa/adire-ui/commit/6f0b0ebfe30c8254119cac14a9d44d0219861a29) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's `--bg-subtle` is a step down from raised surfaces in light mode (`--color-base-100`), so a subtle fill, such as a hover or a quiet panel, shows on a card instead of nearly matching it.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - Drawer visibly slides in and out: it takes the slow motion step, eases out on the way in and in-and-out on the way back, and no longer fades while it moves. The scrim behind it fades over the same time.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - A `<kbd>` reads as a keycap: a fixed-height raised key with a heavier bottom border, centered mono text in the heading color, and medium corners, sitting on the line in prose. Button's stories add `linkAs` on a download link, `className` overriding the size's padding, and `getButtonClasses` on a file input's label.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`eba22ea`](https://github.com/Timonwa/adire-ui/commit/eba22ea1ac1abe12692af9e0efed57c30d76c4c0) Thanks [@Timonwa](https://github.com/Timonwa)! - The `list-controls-shared` item's description now says it can be used on its own, for a list you build yourself, as well as with DataTable.

- [#117](https://github.com/Timonwa/adire-ui/pull/117) [`395edf6`](https://github.com/Timonwa/adire-ui/commit/395edf6291109d1a8824a0cfaa1241e5babc8b0c) Thanks [@Timonwa](https://github.com/Timonwa)! - A Drawer slides in from its own edge in right to left, and a plain range fills from the right, on a page that sets `dir="rtl"`. Both rules used `:dir(rtl)`, which a production build can rewrite into a list of languages that such a page never matches; they now read the `dir` attribute.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`959ead7`](https://github.com/Timonwa/adire-ui/commit/959ead793de9641fccac647f544b98971a1430cf) Thanks [@Timonwa](https://github.com/Timonwa)! - Select's typeahead times each key with the key event's own `timeStamp` instead of `Date.now()`, so an app whose lint enforces React's purity rule accepts the file as installed, as Menu already does.
