# adire-ui-registry

## 0.1.0

### Minor Changes

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`06dce62`](https://github.com/Timonwa/adire-ui/commit/06dce6229d76e590ed4533d369d59b89ddba5431) Thanks [@Timonwa](https://github.com/Timonwa)! - Every component now meets WCAG 2.2 AA in light and dark mode, with increased contrast, in forced colors and right to left. Warning fills (progress bars, usage meters, the switch, slider thumbs, tab underlines) use the warning text color, since the yellow can't reach 3:1 against a light track. In every theme Adire UI ships, high contrast's muted text, placeholders and dark borders are a step stronger; a theme file you've installed is yours and keeps its values, so copy those lines from the shipped theme to take them. Alert and the empty, loading and error states fill in their words after their live region mounts, so screen readers announce them; reinstall them with `npx adire-ui add` to get the new `live-shared` file. Lightbox takes a `labels` prop for its Previous, Next, Close and plugin labels, so an app can translate them. DataTable and CardGrid take an `emptyDescriptionLabel`, announce a page change, and DataTable's list container is a plain `div` rather than a second named landmark. A bare Checkbox, Radio or Switch renders inside a `<label>` that grows its hit area to 24px.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - A closed Accordion item shows a hover, matching Button's variant of the same name: solid darkens to the tone's strong fill, soft takes its tone's hover tint, and outline takes the tone's soft fill. An open item shows none, so the hover can't flicker off as the pointer moves from the header into the text.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`9b5710c`](https://github.com/Timonwa/adire-ui/commit/9b5710c1a6dcb7f65b4aca2a5eaa8d7fdf10cb0c) Thanks [@Timonwa](https://github.com/Timonwa)! - AvatarGroup is a base component now, beside Avatar, as ButtonGroup, ChipGroup and CheckboxGroup are. It installs to `<ui>/base/avatar-group.tsx`, so import it from `@/ui/base/avatar-group`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`2e4f67b`](https://github.com/Timonwa/adire-ui/commit/2e4f67b4001a05c2ed422a351ba9755fc0f96b20) Thanks [@Timonwa](https://github.com/Timonwa)! - Image and Avatar now show a new photo after a failed one, and count an image that loaded before hydration as loaded. Image calls your `onLoad` and `onError` as well as its own, and forwards `ref` to the picture. Rename Image's `as` prop to `imageAs`, matching Avatar. Avatar adds `variant`, `fallback` and `onLoadingStatusChange`. The new `useImageLoadingStatus` hook tracks an image's status for your own components.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`a641e1c`](https://github.com/Timonwa/adire-ui/commit/a641e1cb15e0173c9187e8e89b5120b663b48aaf) Thanks [@Timonwa](https://github.com/Timonwa)! - Button, IconButton, Badge and Link gain the options apps ask for most.

  - Button: `loadingText` replaces the label while loading, `loadingPlacement="center"` puts the spinner in the middle and keeps the button's width and name, and `spinner` takes your own. `justify` places a full-width button's content, and `focusableWhenDisabled` keeps a disabled button in the Tab order with `aria-disabled`, so a tooltip can say why.
  - Button and IconButton take a `surface` variant: a tint with a border in the tone's color. `INTERACTIVE_VARIANTS` now holds it.
  - IconButton takes the tone of a container that sets `ButtonToneContext`, such as Alert, as Button does, and `edge` lines its icon up with the text beside it.
  - Badge takes `surface` and `plain` variants (`BADGE_VARIANTS`), `circle` for a short count, `start` and `end` icons, and `href` to link to a page. `LABEL_SURFACE_TONE_CLASSES` in `scales` holds the surface look for labels.
  - Link takes `disabled`, which renders a `<span>` with the link role and `aria-disabled`. An `underline` link with `aria-current="page"` takes the heading color and a heavier weight.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`d63d6fd`](https://github.com/Timonwa/adire-ui/commit/d63d6fd635de1968b7d5baebc18ae18255f20ed4) Thanks [@Timonwa](https://github.com/Timonwa)! - Checkbox, Radio, Switch and ChoiceSwitch handle read-only, errors and uncontrolled use.

  - `readOnly` works on Checkbox, Switch, RadioGroup and ChoiceSwitch: the control stays focusable with `aria-readonly`, and a click, a click on its label, Space and the arrow keys no longer change it or fire `onChange`. A native checkbox or radio ignores `readOnly`, so each component blocks the change itself.
  - Checkbox and Switch take `error`, wired through `aria-describedby` and `aria-invalid`. RadioGroup's error no longer has `role="alert"`: a field error is described, not announced, and the app moves focus on submit.
  - Checkbox takes `labelPlacement` and `uncheckedValue`, which a form submits while the box is clear. Switch takes `thumbIcon`.
  - RadioGroup takes `defaultValue`, `readOnly` and `labelPlacement`, and a disabled group dims each radio's label.
  - ChoiceSwitch works uncontrolled through `defaultValue`, `onValueChange` is optional, each option takes `disabled`, and option ids come from `useId`, so a value with a space works.
  - Checkbox, Radio and Switch put `data-slot="checkbox"`, `"radio"` or `"switch"` on the root that takes `className`; the native input is now `checkbox-input`, `radio-input` or `switch-input`. `CHECKBOX_LABEL_PLACEMENTS`, `RADIO_LABEL_PLACEMENTS`, `RADIO_GROUP_ORIENTATIONS` and `SWITCH_LABEL_PLACEMENTS` name their word sets.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`d63d6fd`](https://github.com/Timonwa/adire-ui/commit/d63d6fd635de1968b7d5baebc18ae18255f20ed4) Thanks [@Timonwa](https://github.com/Timonwa)! - Input, Textarea, NativeSelect and Label get the options forms need most.

  - Input takes `loading` and `loadingPlacement`: a spinner inside the field while something it depends on loads, with `aria-busy`, and the field stays usable.
  - Textarea takes `resize` (`vertical`, `none`, `horizontal` or `both`, `TEXTAREA_RESIZES`).
  - NativeSelect takes `options` as data, with groups and disabled options (`NativeSelectOption`, `NativeSelectOptionGroup`), and a `start` icon.
  - Input, Textarea and NativeSelect take `wrapperClassName` for the outer box, which has its own slot (`input-field`, `textarea-field`, `native-select-field`), and Input and NativeSelect name the box around the control (`input-control`, `native-select-control`).
  - Their errors no longer have `role="alert"`: a field error is described through `aria-describedby`, and the app moves focus on submit.
  - Label puts `className` on the `<label>`, which carries the `label` slot; the row around it is `label-row`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`d63d6fd`](https://github.com/Timonwa/adire-ui/commit/d63d6fd635de1968b7d5baebc18ae18255f20ed4) Thanks [@Timonwa](https://github.com/Timonwa)! - Chip, Tag, IconTile and Separator gain their missing options.

  - Chip keeps its own state: `defaultSelected` starts it pressed and `onSelectedChange(selected)` reports each change, while `selected` still controls it. It takes a `variant` (`outline` or `soft`, `CHIP_VARIANTS`) and a `start` icon, and is now a client component.
  - Tag takes a `surface` variant (`TAG_VARIANTS`), an `end` icon, `href` to make its text a link, and `disabled`. Backspace and Delete on its remove button call `onRemove`.
  - IconTile takes a `surface` variant (`ICON_TILE_VARIANTS`).
  - Separator takes `variant` (`solid`, `dashed` or `dotted`), `thickness` (`thin`, `medium` or `thick`), `inset` and `labelPlacement`. Its line is now a border, which forced colors mode keeps, and its word sets have constants (`SEPARATOR_ORIENTATIONS` and the rest).

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`d63d6fd`](https://github.com/Timonwa/adire-ui/commit/d63d6fd635de1968b7d5baebc18ae18255f20ed4) Thanks [@Timonwa](https://github.com/Timonwa)! - Overlay, ProgressBar, Skeleton and Spinner gain the options apps ask for most.

  - Overlay fades out when `open` turns false, then unmounts, and `contained` covers its nearest positioned parent in place of the viewport. `OVERLAY_OPACITIES` names its word set. It's now a client component.
  - ProgressBar takes `min`, `showLabel`, `valueLabel` (the shown value and `aria-valuetext`), `striped` and `orientation="vertical"`.
  - Skeleton wraps content: with `children`, it takes their exact shape while `loading`, then shows them. It takes `radius` and `animated`, and `SKELETON_SHAPES` names its shapes.
  - Spinner takes `variant` (`ring`, `dots` or `bars`), `thickness`, `speed` and `size="text"`, and with `children` it stands in for them while `loading`. `SPINNER_TONES` and the other constants name its word sets.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`d63d6fd`](https://github.com/Timonwa/adire-ui/commit/d63d6fd635de1968b7d5baebc18ae18255f20ed4) Thanks [@Timonwa](https://github.com/Timonwa)! - SwatchPicker, Avatar and the theme mode parts gain the options apps ask for most.

  - SwatchPicker takes `swatches` with any colors, each of which can be `disabled`, plus `defaultValue`, `disabled` and `columns` for a grid. `onValueChange` is now optional, since the picker keeps its own state without `value`. The swatches are one Tab stop, and the arrow keys, Home and End move between them.
  - ThemeModeProvider adds `toggleMode`, `resetMode` and `systemMode` to what `useThemeMode` returns. `forcedMode` shows one mode without changing the saved choice, and `suppressTransitions` switches every color at once. `setMode` also takes a function of the current choice, and `storage` saves the choice somewhere other than `localStorage`. The `ThemeModeUpdate` and `ThemeModeStorage` types describe them.
  - ThemeModeScript's file adds `saveMode` and `clearStoredMode`, and `applyMode` and `readStoredMode` take a storage as their last argument.
  - Avatar takes `href`, which makes it a link, and `AVATAR_TONES` names its tones.
  - `readSystemMode` and `setModeAttribute` are safe to call on the server, where they read light and set nothing.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`78ee728`](https://github.com/Timonwa/adire-ui/commit/78ee7283198e4186896e342e537e7944c77aef30) Thanks [@Timonwa](https://github.com/Timonwa)! - New base components: Kbd, Code, Mark and VisuallyHidden.

  - Kbd draws a key as a keycap, and `label` names a symbol such as ⌘ for screen readers. A `<kbd>` that holds other `<kbd>` elements, a key combination, is no longer drawn as a keycap itself.
  - Code shows a short piece of code in a line of text, in a tinted box or, with `variant="plain"`, in the monospace font alone. Long code wraps.
  - Mark highlights relevant text in the `primary`, `secondary` or `neutral` tint, and in the system's highlight colors in forced colors mode.
  - VisuallyHidden hides content from sight but keeps it for screen readers, and `focusable` shows it while something inside has focus.
  - `adire-ui theme check` also checks a key's text on its keycap (`--heading` on `--surface-raised`).

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`78ee728`](https://github.com/Timonwa/adire-ui/commit/78ee7283198e4186896e342e537e7944c77aef30) Thanks [@Timonwa](https://github.com/Timonwa)! - New base components: CloseButton, SkipLink, Blockquote and DescriptionList.

  - CloseButton is a ghost IconButton with an ✕, named "Close" unless you pass `label`, and takes `icon` and IconButton's props.
  - SkipLink links to the main content, hidden until it has keyboard focus, with `href` defaulting to `#main`.
  - Blockquote sets a quotation apart with a line at its start in a `tone`, and `attribution` puts who said it underneath in a `<figure>`.
  - DescriptionList pairs terms and descriptions on a `<dl>`, from `items` or `DescriptionListItem` parts, stacked or `horizontal`, and `divided`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`78ee728`](https://github.com/Timonwa/adire-ui/commit/78ee7283198e4186896e342e537e7944c77aef30) Thanks [@Timonwa](https://github.com/Timonwa)! - New base components: Table, ProgressCircle, CopyButton and Indicator.

  - Table is a styled native table built from `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell` and `TableCaption`, with `size`, `striped`, and `regionLabel` to make a wide table's scrolling box a named Tab stop.
  - ProgressCircle shows progress as a ring, with `showValue`, `valueLabel`, `tone`, `size` and `thickness`, and fills counterclockwise in right to left.
  - CopyButton copies `value` to the clipboard, shows a check and announces "Copied", with `labels`, `onCopy` and `resetAfter`.
  - Indicator anchors a dot or a `count` to another element's corner, with `max`, `showZero`, `hidden`, `placement`, `tone` and a `label` for screen readers.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`78ee728`](https://github.com/Timonwa/adire-ui/commit/78ee7283198e4186896e342e537e7944c77aef30) Thanks [@Timonwa](https://github.com/Timonwa)! - New base components: ButtonGroup and ScrollArea.

  - ButtonGroup holds related Buttons or IconButtons in a named `role="group"`, joined into one shape or, with `spaced`, set apart, in either `orientation`.
  - ScrollArea scrolls its content inside a named region keyboard users can reach, with the platform's scrollbar in your theme's color, `thin` or `auto`, in the `orientation` you pick.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`a9f7ff5`](https://github.com/Timonwa/adire-ui/commit/a9f7ff55783bf68b3362857112b72e4810106f54) Thanks [@Timonwa](https://github.com/Timonwa)! - Three base props take the names the rest of Adire UI uses. Overlay's `visible` is now `open`, as on every other overlay. Separator's `decorative`, which was `true` by default, is now `semantic`, off by default: replace `decorative={false}` with `semantic`. Tag's `name` is now `textValue`, since `name` is a form field's name everywhere else.

- [#116](https://github.com/Timonwa/adire-ui/pull/116) [`de4e407`](https://github.com/Timonwa/adire-ui/commit/de4e407aa516705924038b9e1f9f504d252c642d) Thanks [@Timonwa](https://github.com/Timonwa)! - A selected Chip shows a check mark before its words, so its state no longer rests on color. Meter takes `amountLabel` and `overLabel`, and Avatar takes `fallbackLabel`, so an app can translate the words they wrote in English.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`9351e8e`](https://github.com/Timonwa/adire-ui/commit/9351e8ed741bb83d5b75df8120efe0fcf7c5c5ef) Thanks [@Timonwa](https://github.com/Timonwa)! - Every class map in `scales` is now named `<NOUN>_CLASSES`, so a name says whether you loop over it or index it: rename `RADII` to `RADIUS_CLASSES`, `GAP` to `GAP_CLASSES`, `TEXT` to `TEXT_CLASSES`, `TEXT_DENSE` to `TEXT_DENSE_CLASSES`, `FIELD_HEIGHT` to `FIELD_HEIGHT_CLASSES`, `FIELD_TEXT` to `FIELD_TEXT_CLASSES`, `PANEL_WIDTH` to `PANEL_WIDTH_CLASSES`, `SOLID_TONES` to `SOLID_TONE_CLASSES`, `LABEL_TONES` to `LABEL_TONE_CLASSES`, `MESSAGE_TONES` to `MESSAGE_TONE_CLASSES`, `SURFACE_TONES` to `SURFACE_TONE_CLASSES`, `FILL_TONES` to `FILL_TONE_CLASSES`, `ACCENT_TONES` to `ACCENT_TONE_CLASSES`, `SLIDER_SIZES` to `SLIDER_SIZE_CLASSES`, and `FIELD_BUTTON_SIZES` to `FIELD_BUTTON_SIZE_FOR`. `LINK_VARIANTS` is now the list of link variants, and the map is `LINK_VARIANT_CLASSES`. New `FOCUS_RING_PEER` draws the focus ring on the part beside a hidden native input; Switch, DualToggle and SegmentedControl use it. The unused `focus-ring` utility, which didn't match the components' ring, is removed from `index.css`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3b92e0d`](https://github.com/Timonwa/adire-ui/commit/3b92e0d7ed08947751d02f8132a98d9786fea188) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui theme` does everything about themes:

  - `theme <name> --preset <code>` writes your own theme from a theme builder preset and switches to it. `--only colors,fonts` takes those parts onto your active theme, `--overwrite` replaces a theme file you already have, and `--no-switch` keeps your active theme.
  - `theme check` checks a theme's variables in light and dark and its contrast together. It takes a theme's name or a file's path, and works on a file outside an app. `theme-variables.json` lists the variables for each.
  - `theme tokens` writes a theme as Figma variables.
  - `init` chooses the first theme only. In an app that's set up, `init --theme` and `init --preset` stop and give the `theme` command to run. `init` also works when the active theme is one you made.
  - A theme written from a preset describes itself, not the default theme, and its header names the preset that writes the whole file, after `--only` too.
  - A bad preset, name or part is reported before anything is downloaded.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`4a96902`](https://github.com/Timonwa/adire-ui/commit/4a96902ff4c5c267ae47725360dd1071ca646ebc) Thanks [@Timonwa](https://github.com/Timonwa)! - CommandMenu takes a `width`, from `xs` to `3xl`, for long commands or search results. It stays `md` unless you set it.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`4d3e9d9`](https://github.com/Timonwa/adire-ui/commit/4d3e9d914fd9de9f7139b7391c2a50ea1cfbafba) Thanks [@Timonwa](https://github.com/Timonwa)! - CommandMenu can now show results from your own search, such as one on a server. Pass `filter={false}`, search for the text `onInputValueChange` reports, and give the results as `items`. `loading` shows that they're on their way, and `empty` sets the message when there are none. A command with an `href` is a link, so people can open it in a new tab. Screen readers now hear how many commands match as they type, and the new `matches` and `loading` labels set those words.

  In Select, Combobox, Listbox and CommandMenu, a mouse resting over the list no longer takes the highlight when the list scrolls or its options change, so Enter chooses what the keyboard is on.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`a83c75f`](https://github.com/Timonwa/adire-ui/commit/a83c75f154a79ae8d6ec5d2cd6cb24c7d45f4242) Thanks [@Timonwa](https://github.com/Timonwa)! - Each component's looks and colors now come from what the component is. Blockquote takes `variant`, `line` or a tinted `soft` box, in place of `tone`. Mark has one highlight color and no `tone`. List's `tone` is `primary`, `neutral`, `success` or `danger`. Checkbox, CheckboxGroup and Radio take `primary`, `secondary` or `neutral`, Switch adds `success`, and Spinner takes `auto`, `primary` or `neutral`. ChoiceCard, ChoiceSwitch, Chip and ChipGroup have no `tone` and use your theme's main color. The shared list is `BRAND_TONES`, and `ACCENT_TONE_CLASSES` holds those three.

  Every form field takes `variant`: `outline`, as before, or `soft`, a tint with no border. It's on Input, Textarea, NativeSelect, DateInput, TimeInput, PasswordInput, SearchInput, NumberInput, CodeInput, InputGroup, Select, Combobox, Listbox and ColorPicker. ColorInput is new: the browser's own color input, with a label, hint and error, and ColorPicker is built from it. Its `soft` look borders the color itself, so a pale one still shows. The dividers inside a `soft` InputGroup or NumberInput are faint, to match its missing border. Combobox no longer shows a second border in forced colors.

  Table and DataTable share one `variant`: `plain`, `outline` or `bordered`. Both start as `plain`, with horizontal lines only, so a DataTable that should keep its frame and filled header sets `variant="outline"`. DataTable's `borders` is gone: `borders="all"` becomes `variant="bordered"`, and there is no look without lines. Table takes every size from `xs` to `3xl`, on DataTable's steps, and `TABLE_SIZES` is gone. A DataTable column takes `sticky`, `start` or `end`, to stay in place while the rest scrolls sideways, and a sticky header keeps the line under it.

  Card has no `tone`, and its `variant` is `outline`, the default, with a border, or `raised`, a border and a shadow. Its `radius` has no `full`, which cut into the text. The theme's `--surface` is a solid color, so a colored page no longer shows through a Card, Banner, ChoiceCard or Menubar. The `card-surface` class is gone: use `border border-card-border bg-card-bg`. Banner keeps `solid`, `soft` and `outline` in every tone. It draws its own bar, so it no longer installs Card, and exports `BannerSize`, `BannerRadius` and `BannerElevation`. Accordion's `variant` is `plain`, `outline` or `separated`, the default and the look it had. It has no `tone`, and one look covers every panel, so an entry in `items` takes no look of its own.

  Avatar's `tone` is `auto`, `primary`, `secondary` or `neutral`. `auto`, the default, now makes a color of the person's own from their name, any hue and always readable, in place of picking a tone. `getAvatarColorFromName` returns that color as a CSS value and replaces `getAvatarToneFromName`.

  Tabs, TabsNav, Breadcrumbs, SegmentedControl, ToggleGroup, ThemeModeToggle and Rating have no `tone`. Slider, RangeSlider and Stepper take `primary`, `secondary` or `neutral`.

  Meter keeps its `tone` however full it gets. Pass `thresholds`, such as `{ warning: 0.8, danger: 0.95 }`, to take it from green to amber and then red as it fills, and `tone` and `thresholdTones` to use your own tones in their place. A warning fill is now amber rather than brown, in Meter, ProgressBar, ProgressCircle, List and Timeline.

  Rating's filled stars are gold with an amber edge. The gold is a new theme variable, `--rating`, so a theme of your own needs it too: add `--rating: #ffc107;` to its `:root` block and `--color-rating: var(--rating);` beside its other `--color-*` lines.

  Menu, ContextMenu, Menubar, Select, Combobox, Listbox and Tree size the icons you give them to match the text, so an SVG with no size of its own no longer fills the row.

  Stat takes `variant`: `plain`, as before, or `outline` or `raised`, which put the figure in a card that matches Card, with `radius` for its corners.

  Field's `optionalLabel` is now `hint`, the same as Label's, and Field shows its label with Label. The hint shows on a required field too, and screen readers read it with the control. In your CSS, the `field-label` slot is now `label`, and `field-optional` is `label-hint`.

  Every field takes `hint`, the short note beside its label: Input and the fields built on it, Textarea, NativeSelect, Select, Combobox, InputGroup and NumberInput. They show their label with Label, so in your CSS the `input-label`, `textarea-label`, `native-select-label`, `select-label`, `combobox-label` and `input-group-label` slots are now `label`. Input takes `endAction`, a button inside the field at its end. PasswordInput and SearchInput are built on Input, so they take `wrapperClassName`, PasswordInput takes `start`, and their `field`, `field-description` and `field-error` slots are now `input-field`, `input-description` and `input-error`. The `search-input-icon` slot is now `input-start`.

  Every input takes an `id` in place of `label` or `aria-label`, for a Label you place yourself to point at, and Listbox takes `aria-labelledby`. TypeScript still refuses an input with no name at all.

  Fieldset takes `columns`, the number of columns its `columns` layout has, with fewer where they'd be narrower than `minColumnWidth`.

  Everything that looks and presses like a ghost button now is one. NavigationMenu's top links and group buttons, Menubar's menu names, Pagination's controls and Breadcrumbs' “…” are Buttons, so they take Button's height, text, corners and hover at each `size`. Collapsible's trigger has a ghost Button's look too, and the rows of Menu, NavigationMenu's panels and Tree have its hover. A link in TableOfContents takes the same fill as a pill set in from its rule, as in TabsNav. `getButtonClasses` moved to `@/lib/utils/button-classes`, where a server component can call it, and is still exported from Button; `getRowClasses` beside it is for a row of your own. ToggleGroup's buttons and ErrorState's “Show details” take the same look, and unselected Tabs, SegmentedControl options and outline Chips take the same hover. Everything disabled now fades to 50%, as a disabled Button does, and never twice: a field's box used to end up lighter than its label. A disabled Slider or RangeSlider fades whole, label included. A ghost or outline Button that can't be pressed no longer changes under the pointer, and DataTable's sort buttons have no hover.

  The line spacing of a description and error is now the same under every field, and `getArrowKeyIndex` in `@/lib/utils/dom` says which item an arrow key, Home or End moves to, for a set of items of your own.

  A toggle that's on looks pushed in, in place of the bar under its label: a `pressed` Button or IconButton keeps its `variant` and takes an inner shadow, and so do ToggleGroup's buttons, in your theme's main color. The `link` variant ignores `pressed`. `getButtonClasses` takes `pressed` too.

  Menu's checkbox and radio items show their tick at the end of the row, as Select's options do, and so does ThemeModeToggle's `menu`. The items' corners follow the menu's `radius`, so the highlight under the pointer nests inside the panel; ContextMenu, Menubar and ThemeModeToggle do the same. Menubar's `radius` sets the corners of its bar too, not only its menus. The rows in a `md` panel are a little rounder, there and in Select, Combobox, Listbox, CommandMenu and NavigationMenu, and so are SegmentedControl's options.

  Pagination shows page numbers by default: its `variant` is `numbers`, where it was `worded`. For Previous and Next in words, pass `variant="worded"`. A row of numbers that can't fit, such as on a phone, wraps onto a second line. DataTable and CardGrid still show `summary`. The `edges` variant is gone, since it was `summary` with `showEdges`: pass `showEdges`, which works in every variant, or `showPaginationEdges` on DataTable and CardGrid.

  CommandMenu has a footer with the keys that move, choose and close, hidden on touch screens. Pass `footer` for your own content, or `null` for none. `labels` takes the words `move` and `choose`.

  ContextMenu opens at the pointer inside a parent that's scaled or transformed, where it used to open somewhere else, often off the screen.

  Every component with a `radius` takes `none` to `3xl`. Popover, Modal, AlertDialog and Drawer gain `xs` and `3xl`, Menu, ContextMenu and Menubar gain `xs`, `2xl` and `3xl`, and PhotoGrid gains `3xl`. `full` stays with the components a pill or a circle suits. `BOX_RADII` in `@/lib/utils/scales` lists the steps for a component of your own.

  A disabled CodeInput tells screen readers that its whole group is unavailable, not only each box.

  Tooltip, `DataTableToolbar` and its search, filter, sort and columns parts take a `ref`. The toolbar, search, chips, "Nothing matches" and skeleton parts pass every other prop of their element through, and `DataTableColumnsMenu` takes the other props of Menu. `className` on the filter and sort parts now reaches the panel they open, where it did nothing before.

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

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`e7d41ed`](https://github.com/Timonwa/adire-ui/commit/e7d41ed6ebe56cb860531e152de728467d634368) Thanks [@Timonwa](https://github.com/Timonwa)! - Composite props take the names the rest of Adire UI uses.

  - Accordion: `exclusive` is now a boolean. Each accordion makes its own group name, so two on one page never close each other's panels. AccordionItem keeps `name` for items you group yourself.
  - Menu: `actions` is now `items`, `MenuAction` is `MenuItem` and `MenuActionTone` is `MenuItemTone`.
  - Drawer: `padBody` is now `padded`, as on Modal.
  - DataTable and DataTableToolbar: `titleAs="h3"` is now `headingLevel={3}`, from 2 to 6, as on Card, Accordion and Alert. `DataTableTitleLevel` is `DataTableHeadingLevel`.
  - DataTable: `defaultSort` is now `fallbackSort`, `disableSelection` is `getSelectionDisabledReason`, and `footer`, which replaced the paging bar, is now `pageBar`. `footerFilled` tints the column footer row only.
  - ListFilterMenu: `isDirty` is now `dirty`, `onReset` is `onClear`, `labels.reset` is `labels.clear`, and `trigger` is `triggerVariant`, with `LIST_FILTER_MENU_TRIGGER_VARIANTS` and the `ListFilterMenuTriggerVariant` type.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Accordion, Alert, Banner and AvatarGroup get their full pass.

  - Accordion adds a `surface` variant, `open`, `onOpenChange` and `disabled` on its panels, and a `chevron` slot, and exports `ACCORDION_VARIANTS` and `AccordionAxes`. A disabled panel ignores every press through a small client `AccordionTrigger`; accordions with no disabled panel still need no client JavaScript.
  - Alert adds a `surface` variant (`ALERT_VARIANTS`) and closes through CloseButton. No alert scrolls into view on its own any more: pass `reveal` for one that should, and a danger alert with `reveal` still announces assertively.
  - Alert, Toast and the state panels now render their words in server HTML, so a server-rendered message reads without JavaScript; a region new on the client still fills in after it appears, so screen readers announce it.
  - Banner drops `backgroundImage` (set a background through `className`), renders its message in a `<div>`, adds `defaultOpen` and `dismissible` so it can close itself, and closes through CloseButton.
  - AvatarGroup adds `total` and `showRemainingNames`, and a negative `maxVisible` shows no faces in place of hiding only the last.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - PhotoGrid, ListFilterMenu, ThemeModeToggle and Timeline get their full pass.

  - PhotoGrid adds `layout` (`rows`, `columns` or `masonry`) and `columns`. It keeps one named `<section>` in every state, announces `labels.loading` while loading, shows its own empty state when there are no photos and no `empty`, and passes `spinner`, `spinnerSize` and `contentClassName` to its busy layer instead of the section.
  - ListFilterMenu adds `open`, `defaultOpen`, `onOpenChange` and `className`, and shows an option's `count` beside its label. `SelectOption` takes `count`.
  - `useListControls` keeps a comma inside a multi-choice filter value, escaping it as `%2C` when it stores the filter.
  - ThemeModeToggle adds a `menu` variant and `hideOptionLabels`, and passes your attributes, such as `id`, to its button or `fieldset`.
  - Timeline items take a `tone` that colors their marker. `TIMELINE_TONES` names the set.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Card, Breadcrumbs, ErrorState, LoadingState and EmptyState get their full pass.

  - Card adds `raised`, an opaque surface for translucent themes (`CARD_VARIANTS`), and `orientation="horizontal"` with the image at the start. `--card-pad` now follows the density, so images and divided footers line up in every style, and `CardDescription` takes a `<p>`'s props (`CardDescriptionProps`).
  - Breadcrumbs' `scroll` mode opens at the current page with faded edges, and `onNavigate` lets you navigate in your own code. `BREADCRUMBS_OVERFLOWS` names its word set.
  - ErrorState adds `retrying`, sizes its retry button with `size`, keeps your `children` beside the details and copies through CopyButton.
  - LoadingState adds `loading`, `children` and `minDuration`, so it can stand in for content and stay on screen long enough to read. Its `children` are now the content it stands in for.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Pagination, Stepper and Meter get their full pass.

  - Pagination names the current page "Page 4", renders nothing for `pageCount={0}`, and adds `showEdges` and `disabled`.
  - Stepper adds a step `status` (`error` or `optional`), step `disabled`, `tone` and a `labels` object, which replaces `completeLabel` (use `labels={{ complete: "…" }}`). A step that's a link or a button is named by its label alone, with its description read apart.
  - Meter adds `sections` for the parts of a whole, with a legend, plus `radius` and `locale`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Tabs, TabsNav, SegmentedControl and Toast get their full pass.

  - Tabs and TabsNav add a `pills` look (`variant`, `TABS_VARIANTS`), and a row that overflows fades at its edges. Tabs adds `lazy` panels, keeps a Tab stop when `value` matches no tab, and builds ids from its own id and each tab's place, so a value with a space works.
  - SegmentedControl's `name` is optional, ids no longer come from values, and it adds `orientation` and `readOnly`.
  - Toast adds `toast.update`, `toast.promise` and a per-toast `onOpenChange`. Closing a toast, by its button, `toast.dismiss` or Escape, now plays its exit first, and showing the same id again restarts its time. F6 moves focus into the stack (`hotkey`), and a bottom stack's Tab order now matches what's on screen.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Tooltip, Popover and Menu get their full pass.

  - Tooltip shows no tip on touch, and adds `open`, `defaultOpen`, `onOpenChange`, `disabled`, `closeDelay`, `arrow` and `offset`. Once one tip has shown, the next opens at once if it's moments later.
  - Popover's `open` and `onOpenChange` are optional, with `defaultOpen`, and it adds `openOnHover` (with `delay` and `closeDelay`), `offset`, `matchAnchorWidth`, `arrow` and `initialFocus`. The panel takes a `div`'s attributes and a `ref`, and closes through CloseButton.
  - Menu's `open` and `onOpenChange` are optional, with `defaultOpen`. Items can be `checkbox` or `radio` with `checked`, take a `description` and `closeOnSelect`, and shortcuts draw as keys. The menu adds `onSelect` and `closeOnSelect`, typing the same letter cycles through matches past disabled items, and a disabled link drops its address. `MENU_ITEM_TONES` and `MENU_ITEM_TYPES` name its word sets.
  - Popover and Menu warn in development when `trigger` isn't an element. `ANCHOR_ARROW_CLASSES` in `anchor.ts` places an arrow for any side.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - AlertDialog, Modal, Drawer and Lightbox get their full pass.

  - AlertDialog, Modal and Drawer report how they closed as a second argument to `onOpenChange`: `"close-button"`, `"backdrop"`, `"escape"`, AlertDialog's `"cancel"` or a bottom Drawer's `"swipe"`. Each exports its reason type, such as `ModalCloseReason`. They add `headingLevel`, `initialFocus` and `finalFocus`, and close through CloseButton.
  - AlertDialog has `role="alertdialog"`, and announces `busyLabel` when it has no `children`.
  - Modal adds `title`, a heading beside the close button that names the modal, and `fullScreen`.
  - Drawer drops `width`, since `depth` sets its size, and `radius` rounds only the corners that face the page. Focus starts on its close button, and a bottom drawer closes with a swipe down on its header.
  - Lightbox adds `fullscreen` and `download` buttons, `className` and `ref`, and a photo's `downloadSrc`. Download saves through a plain link and sends no request of its own.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Field, Fieldset, InputGroup, PasswordInput and SearchInput get their full pass.

  - Errors on Field, Fieldset and InputGroup are described, not announced with `role="alert"`, matching Input. `error={true}` marks a control invalid with no empty message, on every control that takes `error`: Input, Textarea, NativeSelect, Checkbox, Radio, Switch, Field, Fieldset, InputGroup, PasswordInput and SearchInput.
  - Field adds `disabled`, `optionalLabel` and `orientation="horizontal"`, and sets `data-invalid` and `data-disabled` on its wrapper. Field and Fieldset no longer need `"use client"`.
  - Fieldset adds `variant="outline"` and `hideLegend`. `FIELDSET_LAYOUTS` and `FIELDSET_VARIANTS` name its word sets.
  - InputGroup dims its frame when disabled, with or without a label, and draws the danger border from `aria-invalid`, so a form library that sets only the attribute gets it.
  - PasswordInput adds `visible`, `defaultVisible` and `onVisibleChange`.
  - SearchInput's clear button and Escape empty the field, controlled or not, and `onChange` hears the empty value. It adds `onSubmit(value)` for Enter.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Select, Slider and RangeSlider get their full pass.

  - Select's error is described, not announced with `role="alert"`, and `error={true}` marks it invalid with no message. Tab chooses the active option and moves on, Alt+Up chooses and closes, and Page Up and Page Down jump ten options. It adds `open`, `defaultOpen` and `onOpenChange`, `clearable` with `clearLabel`, and `readOnly`, and an option takes `textValue`. Groups get a rule between them. A form reset reports the change through `onValueChange`, with `""` for nothing chosen. Its wrappers are `<div>`s, and it places and dismisses its list through the shared `useAnchoredPanel` and `useDismiss`. Choosing several values moves to Combobox and Listbox.
  - Slider adds `onValueCommit`, `marks`, `hideLabel`, `orientation="vertical"` and a fill `origin`. `SLIDER_ORIENTATIONS` names its word set.
  - RangeSlider works uncontrolled through `defaultValue`, and adds `minStepsBetweenThumbs` and `onValueCommit`. A press on the track drags the nearer thumb and focuses it. It places its thumbs from the real span, so a span under 1 works, and the default step for such a span is a hundredth of it. Its field parser reads `1.234,5`, a typographic minus and `1e3`.
  - The range input's track in `forms.css` uses logical sizes and a fill start, for vertical sliders and fills that start past the track's start.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - DataTable, CardGrid and their paging get their full pass, with the Firebase twins.

  - DataTable is framed with a filled header by default, through `variant` (`outline` or `plain`). It adds `loading="skeleton"`, `onRowAction`, `align: "center"`, `selectionActions` for a bar of actions over selected rows, columns the reader can hide through a columns menu (`hideable`, `hiddenColumns`, `DataTableColumnsMenu`) and columns they can resize (`resizable`, `minWidth`, `columnWidths`).
  - DataTable keeps one root with `className` while loading and empty, wires `spinner`, `spinnerSize` and `contentClassName` to its busy layer instead of the `<table>`, tints only rows that open or act on hover, warns in development when `rowHref` or `onRowAction` has no `rowHeader` column, and gives its scroll region a tab stop only while it scrolls, with an inset focus ring. A shown caption lines up with the cells.
  - CardGrid takes `list` with `title`, `headingLevel`, `toolbar` and `chips`, the same toolbar and "Nothing matches" state as DataTable, and a `loadMore` slot. Its busy props no longer land on the empty or loading box, and its page bar keeps its own gaps.
  - The paging's range line is a `<bdi>`, so right-to-left keeps its numbers in order. An empty page reads "0 of 10", never "11–10", and a move the host never finishes is dropped rather than announced against later rows.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: Collapsible, CheckboxGroup, ChipGroup and ToggleGroup.

  - Collapsible shows and hides one section of content on a native `<details>`, with `open`, `defaultOpen` and `onOpenChange`, and renders on the server.
  - CheckboxGroup puts checkboxes that answer one question in a fieldset with a legend, hint and error, reports the ticked values as one list, and can add a box that ticks them all.
  - ChipGroup is a set of chips the reader presses to choose one value or several, in a named group, submitting each pressed value with a form.
  - ToggleGroup is a row of toggle buttons for a toolbar, with one value or several on, one Tab stop, arrow keys between the buttons and icon-only buttons through `hideOptionLabels`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: NumberInput, CodeInput, DateInput and TimeInput.

  - NumberInput is a field for one number with step buttons, shown and read in the reader's locale through `locale` and `formatOptions`, kept between `min` and `max`, stepped by the arrow, Page, Home and End keys as a spin button, and submitted as the plain number through a hidden input.
  - CodeInput is a row of boxes for a one-time code that moves between boxes as the reader types, spreads a pasted or autofilled code across them, reports it through `onComplete`, and submits it through a hidden input.
  - DateInput and TimeInput are Input on the browser's own date and time fields, reporting `YYYY-MM-DD` and 24-hour `HH:mm` through `onValueChange`.
  - `parseStringToNumber` takes an optional `locale`, whose group and decimal marks decide how the text is read.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: ChoiceCard, Rating, Stat and TableOfContents.

  - ChoiceCard is a card the reader chooses as a whole, with a title, a line under it and an icon, around a native checkbox or radio.
  - Rating is a row of stars on native radios, with `clearable`, a hover preview and a `readOnly` mode that shows a rating, fractions included, named in words.
  - Stat is one figure with its label and how much it moved, in a description list, with the direction written as a word and `inverted` for figures that should go down.
  - TableOfContents lists a page's headings as links in a named landmark, nested by `level`, and marks the one the reader has scrolled to with `aria-current`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: Combobox, Listbox and CommandMenu, on one shared list.

  - Combobox is a text field that filters a list as the reader types, choosing one value, or several shown as removable tags with `multiple`. `allowCustomValue` adds what's typed, `filter={false}` with `onInputValueChange` and `loading` takes results from a server, and it says when nothing matches.
  - Listbox shows a list of options in place, for one value or several, with one Tab stop, arrow keys and typeahead.
  - CommandMenu is a command palette in a Modal, narrowed by each typed word and the commands' `keywords`, run with Enter, opened by a `shortcut` such as Cmd+K.
  - Select, Combobox, Listbox and CommandMenu share `listbox-shared`: the option list, its keys, typeahead and how one option draws. Select looks and behaves as before.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: ContextMenu, Menubar, NavigationMenu and Toolbar, with submenus in Menu and toggles on Button.

  - Menu items take `items` for a submenu beside them, opened with the right arrow, a click or the pointer, and closed with the left arrow or Escape.
  - ContextMenu opens Menu's list where the reader right-clicks or long-presses, or with Shift+F10 from inside the area.
  - Menubar lines up menus along a bar, following the ARIA menubar pattern.
  - NavigationMenu is a site's header navigation with link groups in disclosure panels and the current page marked.
  - Toolbar is a named row of controls with one Tab stop and arrow keys, with `ToolbarSeparator` between groups.
  - Button and IconButton take `pressed`, which sets `aria-pressed` and shows a bar under the label, as ToggleGroup's buttons do.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: ColorPicker, FileUpload, ActionBar and Tour.

  - ColorPicker pairs the browser's own color picker with a hex field and optional swatches, reporting lowercase `#rrggbb`.
  - FileUpload collects files from a file button or a drop, checks `accept`, `maxSize` and `maxFiles`, says why any were turned away, lists them with remove buttons, and makes no network calls.
  - ActionBar shows the actions for a selection with its count, floating or inline, and reads the count as it changes.
  - Tour steps through panels beside the elements they explain, each a non-modal dialog with Back, Next and Done.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`73e31d8`](https://github.com/Timonwa/adire-ui/commit/73e31d8f1bdb99ede5b0ca3feb707a59407b8119) Thanks [@Timonwa](https://github.com/Timonwa)! - New components: Tree, Carousel and Splitter.

  - Tree is a tree of items that open and close, following the ARIA tree view pattern, with selection and typeahead.
  - Carousel shows slides one at a time with Previous, Next and a button per slide, keeps hidden slides inert, and only turns on its own after the reader presses Play, holding still under the pointer or focus.
  - Splitter puts a draggable, keyboard-movable separator between two panels, side by side or stacked, following the ARIA window splitter pattern.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`afc048f`](https://github.com/Timonwa/adire-ui/commit/afc048ff8c092be223d916a44ceea3ca7a34e68b) Thanks [@Timonwa](https://github.com/Timonwa)! - The second tier is renamed from components to composites, since everything Adire UI ships is a component. Composites install into `<ui>/composites/` instead of `<ui>/components/`, and import from `@/ui/composites/<name>`: move your `components` folder in your `ui` folder to `composites` and update the imports. In a workspace UI package, the package's `./components/*` export becomes `./composites/*`. The MCP server's `list_components` reports the tier as `composites`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`9351e8e`](https://github.com/Timonwa/adire-ui/commit/9351e8ed741bb83d5b75df8120efe0fcf7c5c5ef) Thanks [@Timonwa](https://github.com/Timonwa)! - New `state` item with `useControllableState`, which Select, Slider and Tabs now share for `value`, `defaultValue` and `onValueChange`. They now call `onValueChange` only when the value changes, so choosing the selected option or tab again reports nothing.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`53a01b6`](https://github.com/Timonwa/adire-ui/commit/53a01b6eade2f639868eef0f4ab05c40afe222a5) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's colors are now the theme builder's Cyan, Yellow and Slate, on the same Soft style, and `adire-ui init` describes it that way.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`112c2e9`](https://github.com/Timonwa/adire-ui/commit/112c2e9b1778f39a9b952b760afbd63b006f91fa) Thanks [@Timonwa](https://github.com/Timonwa)! - New `dom` item with the DOM helpers the components share: `joinIds`, `getNodeText`, `isRightToLeft`, `FOCUSABLE_SELECTOR`, `isFocusable` and `composeEventHandlers`. `getComposedTriggerClick` is removed from `overlay-shared`: use `composeEventHandlers` from `@/lib/utils/dom`, which takes the same two arguments. Tooltip now skips its own click when the trigger's `onClick` calls `preventDefault()`, as Popover and Menu do. The `number` item adds `formatCount` and `DEFAULT_LOCALE`.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`d2ebbab`](https://github.com/Timonwa/adire-ui/commit/d2ebbaba82fc7a68b1fa9f24f3080aec7443622f) Thanks [@Timonwa](https://github.com/Timonwa)! - Adds `Figure`: a picture, quotation or code sample with a `caption` under it, on a native `<figure>` and `<figcaption>`. `captionClassName` styles the caption.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`52d0005`](https://github.com/Timonwa/adire-ui/commit/52d000547340ff04d6a8222872cf9861769eb845) Thanks [@Timonwa](https://github.com/Timonwa)! - Adds `FileInput`, and makes the whole of FileUpload's drop area open the file picker.

  - **FileInput:** a new field on the browser's own `<input type="file">`, with a label, hint and error, as tall as an Input at each size. It reports the files through `onFilesChange`.
  - **FileUpload:** pressing the drop area anywhere opens the file picker. The area has an icon at the top, which `icon` replaces or takes away, and says the kinds, sizes and number of files it takes.
  - **FileUpload's `minSize`:** the smallest file taken, in bytes.
  - **FileUpload's rejection reasons:** `size` is now `too-large`, beside a new `too-small`.
  - **FileUpload's slots:** `file-upload-button` is now `file-upload-choose`, and `file-upload-limits` is new.
  - **Plain file fields:** the button the browser draws in an `<input type="file">` takes the colors of a soft Button, and a slightly deeper tint under the pointer.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`7b77fd2`](https://github.com/Timonwa/adire-ui/commit/7b77fd262932cc106af04f634275771f2b9a4c85) Thanks [@Timonwa](https://github.com/Timonwa)! - Every form field goes back to its starting value when its form is reset, as the browser's own fields do. That covers CheckboxGroup, ChipGroup, ChoiceSwitch, CodeInput, ColorPicker, Combobox, FileUpload, Listbox, NumberInput, RangeSlider, Rating, Select, Slider, SwatchPicker and ToggleGroup, which call `onValueChange`, or `onFilesChange` on FileUpload, when a reset changes the value. A field you control with `value` reports the value it first had. The character count on Input and Textarea and the clear button on SearchInput follow a reset too.

  `useControllableState` takes `resetWith`, a ref to an element in the form, to do the same in your own component, and `useFormReset` runs a function after a form is reset.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`27e3364`](https://github.com/Timonwa/adire-ui/commit/27e33642432ce406e13bd084bd1bf2197d8fc805) Thanks [@Timonwa](https://github.com/Timonwa)! - Gradient is removed: Tailwind CSS's gradient classes draw from your theme's ramps directly, such as `bg-linear-to-r from-primary-300 to-primary-500`, and follow every theme change. Two utilities in `index.css` cover what Gradient added: `text-gradient` paints text with the gradient set on it and falls back to the system text color in forced colors, and `bg-ambient` paints the theme's `--gradient-ambient`. Replace `<Gradient preset="primary">` with a `div` and those classes, and `clipText` with `text-gradient`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`9351e8e`](https://github.com/Timonwa/adire-ui/commit/9351e8ed741bb83d5b75df8120efe0fcf7c5c5ef) Thanks [@Timonwa](https://github.com/Timonwa)! - The overlay and focus hooks move out of `overlay-shared` and `busy-shared` into lib items named for their job, installed in your `lib` folder: `anchor` (`useAnchoredPanel`, `ANCHOR_SIDES`, `ANCHOR_ALIGNS`, `OverlayTriggerProps`), `dismiss` (`useEscapeKey`, `useDismiss`) and `focus` (`useReturnFocus`, `useFocusHeldWhileInert`, and `keepFocusNearby` from `refs`). Import them from `@/lib/utils/<item>` and update these calls, which now take what they act on first and their options in an object: `useEscapeKey(onEscape, { enabled })`, `useDismiss(insideRefs, { open, onDismiss })`, `useFocusHeldWhileInert(holderRef, { inert })`. `useEscapeKey` passes the key event; `useDismiss` takes `shouldDismiss` and waits for a touch's click, so scrolling doesn't close a panel; `useReturnFocus` takes `enabled`; `useAnchoredPanel` returns where the panel landed, hides it while the anchor is out of view and no longer throws for a panel without `popover`; `useFocusHeldWhileInert` keeps a `tabindex` you set on the holder. The `overlay-shared` item is removed.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`64a8de8`](https://github.com/Timonwa/adire-ui/commit/64a8de8626cd0425e6bbd8a5d435d9445f67e22a) Thanks [@Timonwa](https://github.com/Timonwa)! - Each component names its own parts, so a rule in `overrides.css` styles one component and never several at once.

  - EmptyState, ErrorState and LoadingState: `state-panel-title`, `state-panel-description`, `state-panel-text` and `state-panel-actions` are now `empty-state-title`, `error-state-title`, `loading-state-description` and so on.
  - Tabs and TabsNav: `tab-label` and `tab-badge` are now `tabs-trigger-label` and `tabs-trigger-badge`, or `tabs-nav-item-label` and `tabs-nav-item-badge`.
  - DataTable and CardGrid: `page-bar`, `page-bar-rows` and `page-bar-count` are now `data-table-page-bar` or `card-grid-page-bar`, with `-rows` and `-count`. DataTable's box, which takes `className`, is now `data-table`, and its `<table>`, which takes `tableClassName`, is `data-table-table`.
  - AlertDialog, Modal and Drawer: `panel-close` is now `alert-dialog-close`, `modal-close` or `drawer-close`.
  - The busy box is now `modal-busy`, `drawer-busy`, `data-table-busy`, `photo-grid-busy` or `list-filter-menu-busy`, in place of `busy-wrap`.
  - Card: `card-actions` is now `card-header-action`.
  - Popover's close button is `popover-close`.
  - Stepper's `className` goes on its root, `stepper`, in place of the list inside it.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`27e3364`](https://github.com/Timonwa/adire-ui/commit/27e33642432ce406e13bd084bd1bf2197d8fc805) Thanks [@Timonwa](https://github.com/Timonwa)! - InputGroup replaces InputSelect. It holds an input with parts at its start or end: `InputGroupText` for text such as a currency sign or a domain, `InputGroupSelect` for a choice such as a currency or a dial code, or a Button or IconButton such as copy. `attached` joins the parts as filled boxes. Replace `<InputSelect selectOptions={…} selectLabel="Currency" … />` with `<InputGroup end={<InputGroupSelect aria-label="Currency" options={…} />} />`. Select now honors an `aria-invalid` you pass, for form libraries that set only the attribute. New `FIELD_LABEL_CLASSES` and `FIELD_HELPER_CLASSES` in `scales` give a field's label and helper text sizes, which Field, Select and InputGroup share.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`b876ab9`](https://github.com/Timonwa/adire-ui/commit/b876ab9276a109e5e61c4867cc723af88f0cb20d) Thanks [@Timonwa](https://github.com/Timonwa)! - A component with several words of interface text takes them in one `labels` object, with a function for any entry that holds a number, so a translation keeps its own word order and plurals. Each object has a `<Component>Labels` type and a `DEFAULT_<COMPONENT>_LABELS` constant with the English defaults.

  - Pagination: `previousLabel`, `nextLabel`, `firstLabel`, `lastLabel`, `previousWord`, `nextWord`, `pageLabel` and `summary` move into `labels` as `previous`, `next`, `first`, `last`, `previousText`, `nextText`, `page(page, isCurrent)` and `summary(page, pageCount)`. The Firebase twin takes `previous`, `next`, `first`, `last`, `previousText` and `nextText`, and keeps `summary` as content.
  - DataTable and CardGrid: `loadingLabel`, `emptyLabel`, `emptyDescriptionLabel`, `rowActionsLabel`, `selectAllLabel`, `pageSizeLabel`, `busyLabel` and `rangeLabel` move into `labels` as `loading`, `emptyTitle`, `emptyDescription`, `rowActions`, `selectAll`, `pageSize`, `busy` and `range(from, to, total)`. `labels` also takes Pagination's control names, `selectionStatus(count, total)` and `pages(caption)`, so the paging landmark and the selection count can be translated. `rangeLabel={false}` is now `hideRange`. The Firebase twins take `range` for a line your code writes, such as "Page 3".
  - `usePaging` and `PageBar` take `labels` (`PagingLabels`) and `hideRange`, and the result's `rangeLabel` is now `range`.
  - ErrorState: `retryLabel`, `detailsLabel`, `copyLabel` and `copiedLabel` move into `labels` as `retry`, `details`, `copy` and `copied`.
  - ListFilterMenu: `appliedLabel`, `sortByLabel`, `orderLabel`, `ascendingLabel`, `descendingLabel` and `resetLabel` move into `labels` as `applied`, `sortBy`, `order`, `ascending`, `descending` and `reset`.
  - RangeSlider: `fieldLabels` becomes `labels`, which also takes `lowThumb(label)` and `highThumb(label)` for the thumbs' names, in place of the English "minimum" and "maximum".
  - ThemeModeToggle: `labels` also takes `current(label, mode)` and `switchTo(mode)` for the `button` shape's name and announcement, and `showLabel` is now `showModeLabel`.
  - Breadcrumbs: `expandLabel` is now a function given the number of hidden entries.
  - Modal requires `label` or `labelledBy`, so its scrolling body is never named "Content".
  - LoadingState: `labelHidden` is now `hideLabel`.

- [#169](https://github.com/Timonwa/adire-ui/pull/169) [`1f021fd`](https://github.com/Timonwa/adire-ui/commit/1f021fd25699e96c898c5af81a698c9de883a926) Thanks [@Timonwa](https://github.com/Timonwa)! - SegmentedControl starts on its first option that isn't disabled when you pass neither `value` nor `defaultValue`, so one view is always chosen. Pass `defaultValue` to start on another. The range under a paged DataTable or CardGrid no longer runs past the total, such as "5–8 of 5", while the last page's rows are on their way. The Firebase CardGrid shows its range when you pass it a `list`. Carousel with `autoPlayInterval` now starts turning on its own, with a Pause button, and waits for Play only when the reader's device asks for reduced motion. Every component's `Default` story now shows the least code it needs, and the props it used to carry have stories of their own.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`27e3364`](https://github.com/Timonwa/adire-ui/commit/27e33642432ce406e13bd084bd1bf2197d8fc805) Thanks [@Timonwa](https://github.com/Timonwa)! - ExternalLink is removed and Link takes `external`: it opens the address in a new tab with `rel="noopener noreferrer"`, adds an arrow after the text and a note for screen readers, and renders a plain `<a>`. Replace `<ExternalLink>` with `<Link external variant="underline">` (Link's `variant` defaults to `plain`), `hideIcon` with `externalIcon={null}`, and `announceNewTab={false}` with `newTabLabel=""`. `newTabLabel` translates the note, which was fixed English before, and `externalIcon` takes your own mark in place of the arrow. The arrow's slot is `link-icon`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`411065d`](https://github.com/Timonwa/adire-ui/commit/411065db9a70337db5f1c491bf74d970fb847432) Thanks [@Timonwa](https://github.com/Timonwa)! - Link's variants are named for what they do: `plain`, the default, takes the look of the text around it, and `underline` is for a link in running text. The `secondary` variant and the `underline` prop are removed, and so are the `--link-secondary` and `--link-secondary-hover` theme variables. For an underline on hover, add `className="hover:underline"` to a `plain` link.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`2e1200d`](https://github.com/Timonwa/adire-ui/commit/2e1200d786081ff37fed82c8b2bfa5a0a5ab9dd3) Thanks [@Timonwa](https://github.com/Timonwa)! - `List` and `ListItem` replace BulletList and BulletListItem. List covers bulleted, numbered and lettered lists (with `start` and `reversed`), the tone dot, icons per list or item, and no marker. Replace `<BulletList>` with `<List marker="dot" tone="primary">` and `<BulletListItem>` with `<ListItem>`, and run `npx adire-ui add list`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3646539`](https://github.com/Timonwa/adire-ui/commit/36465392e3950eead0eb84ea0d1e85abaefff401) Thanks [@Timonwa](https://github.com/Timonwa)! - LoadingState takes `overlay`, which keeps its content on screen, dimmed and out of reach, while it's saved or refreshed. Every wait now gets its own `delay` and `minDuration`, not only the first.

- [#126](https://github.com/Timonwa/adire-ui/pull/126) [`853e14f`](https://github.com/Timonwa/adire-ui/commit/853e14fddaa818cf644fec23c436aa526f9ff618) Thanks [@Timonwa](https://github.com/Timonwa)! - `npx adire-ui mcp` runs Adire UI's MCP server, so an AI coding tool can work with Adire UI for you. It looks up components by everyday words, each prop with its allowed values and default, the parts you can style, the examples, your theme's tokens, and the docs. It also sets Adire UI up, adds, updates, and removes components, and changes the theme, and shows you the plan before it changes anything. `npx adire-ui mcp add` connects Claude Code, Cursor, or VS Code to it, in the tool's project file, and `init` offers to do it when it finishes. The registry now ships each item's props, parts, and stories in `r/docs/` for the server to read.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`35d8909`](https://github.com/Timonwa/adire-ui/commit/35d89096c56ea539e3c944973966c6d65fa3b432) Thanks [@Timonwa](https://github.com/Timonwa)! - Menu takes a `groupLabel` on its actions: adjacent items with the same `groupLabel` form a named group under a visible heading, which arrow keys and typeahead pass over. ThemeModeToggle's button takes `showNextMode`, which shows the mode a press switches to, icon and label, and names the button for that action ("Switch to Dark").

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - Meter's `format` prop is now `formatValue`, the name Slider and RangeSlider use for the same job. Rename `format` to `formatValue` where you pass it.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`9351e8e`](https://github.com/Timonwa/adire-ui/commit/9351e8ed741bb83d5b75df8120efe0fcf7c5c5ef) Thanks [@Timonwa](https://github.com/Timonwa)! - The `modal-shared` item is renamed `modal-dialog`: import `useModalDialog`, `ModalPanel`, `isOnBackdrop` and `backdropClose` from `@/ui/composites/modal-dialog`. `useModalDialog` takes its options in an object: `useModalDialog(dialogRef, { open, onClose, initialFocus })`.

- [#160](https://github.com/Timonwa/adire-ui/pull/160) [`cc5b282`](https://github.com/Timonwa/adire-ui/commit/cc5b28295daaf283b0682a0776c607904f735eea) Thanks [@Timonwa](https://github.com/Timonwa)! - Everything is named Adire UI. The CLI is published as `adire-ui` and runs as `npx adire-ui`, its MCP server is `"adire-ui"` in your editor's config, and `ADIRE_REGISTRY` is `ADIRE_UI_REGISTRY`. An app's setup file is `adire-ui.json`, the stylesheets install into an `adire-ui/` folder, the mode script is `adire-ui-mode.js`, and items are named `@adire-ui/<name>` and `@adire-ui-firebase/<name>`. Releases are tagged `adire-ui-registry@<version>`.

- [#176](https://github.com/Timonwa/adire-ui/pull/176) [`d36d3f7`](https://github.com/Timonwa/adire-ui/commit/d36d3f7581525e5c730f8b1772928787e7703950) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme's colors are written in `oklch()`, including those in the theme files the theme builder and the CLI write. Themes made from named colors, such as the default's cyan and yellow, look more vivid on screens that show more colors than sRGB, and the same as before on others. A custom hex code keeps its exact color. Hex colors in your own theme file still work.

  `theme check` reads `oklch()` colors. `theme tokens` writes them in OKLCH with a hex fallback, and its Figma files stay in sRGB.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`486d864`](https://github.com/Timonwa/adire-ui/commit/486d864597463d49a4004436af70f9fac4c592ce) Thanks [@Timonwa](https://github.com/Timonwa)! - Everything that opens or closes now reports it the same way, through `onOpenChange(open)`. Rename `onClose` to `onOpenChange` on AlertDialog, Modal, Drawer, Alert, Banner and `ModalPanel`; it's called with `false` on close, so pass your state's setter: `onOpenChange={setOpen}`. Lightbox takes `open` beside `index`, and closes through `onOpenChange`: replace `index={index} onClose={() => setIndex(undefined)}` with `open={index !== undefined} index={index} onOpenChange={() => setIndex(undefined)}`. `useModalDialog`'s `onClose` option keeps its name.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`9351e8e`](https://github.com/Timonwa/adire-ui/commit/9351e8ed741bb83d5b75df8120efe0fcf7c5c5ef) Thanks [@Timonwa](https://github.com/Timonwa)! - Three shared files are renamed for what they hold: `paged-shared` becomes the `paging` item (`@/ui/composites/paging`, and `@adire-ui-firebase/paging` with its `paging-firebase` file), and `list-controls-shared` becomes `list-controls` (`@/ui/composites/list-controls`). Pagination's `pageItems` is renamed `getPageItems` and takes its counts in an object: `getPageItems(page, pageCount, { siblingCount, boundaryCount })`, both `1` by default.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`7990569`](https://github.com/Timonwa/adire-ui/commit/79905698eef5bbe03c480303aa7c989d2f41c95b) Thanks [@Timonwa](https://github.com/Timonwa)! - Paging uses one name per idea across DataTable, CardGrid, `usePaging`, `useListControls` and the Firebase twins. Rename `rowsPerPage` to `pageSize`, `rowsPerPageOptions` to `pageSizeOptions`, `onRowsPerPageChange` to `onPageSizeChange`, `rowsPerPageLabel` to `labels.pageSize`, `totalRows` to `totalCount`, `hasNext` and `hasPrevious` to `hasNextPage` and `hasPreviousPage`, and `totalKnown` to `isTotalKnown`. `usePaging`'s result returns `pageSize` and `items` in place of `perPage` and `visible`, and `useListControls`' params and actions use `pageSize` and `setPageSize` in place of `limit` and `setLimit`.

  The page size now works like every other value: pass `pageSize` with `onPageSizeChange` to keep it in your state, where a new value always takes effect, or `defaultPageSize` to let the component keep it. Before, a new `rowsPerPage` was ignored unless you also passed `onRowsPerPageChange`. Replace a starting `rowsPerPage={10}` with `defaultPageSize={10}`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3da1f28`](https://github.com/Timonwa/adire-ui/commit/3da1f280684172b106ffb066158ccbe0c9b8bafb) Thanks [@Timonwa](https://github.com/Timonwa)! - Prose styles description lists, task lists, table captions and `<details>`, and spaces several paragraphs inside a quote, a list item or a description.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - SegmentedControl, Switch, Badge, Tabs and TabsNav take the look the website's design draws for them.

  - SegmentedControl: the chosen segment sits raised on a white surface on a quiet track, with room around it, and the `tone` colors its text instead of filling the segment. The track no longer draws a ring.
  - Badge: fully round by default (`radius="full"`), with a little less side padding at `md` and more room before the status dot.
  - Tabs and TabsNav: the selected tab's text is the heading color in every tone, and the tone colors only its underline. Selected and unselected tabs share one weight, and `sm` tabs have more room at the sides. Controls passed in `actions` sit at the end of the row with no divider before them.
  - Switch: the track is a solid fill in both states, gray when off and the tone's color when on, and the thumb is a raised white circle that moves to the other side.
  - Button's story has controls for `disabled`, `start` and `end`, and its text reads "Dye the cloth". `href` is left out of the controls. New `Variants` and `Tones` stories show each on its own.

  Run `npx adire-ui add segmented-control switch badge tabs tabs-nav --overwrite` to take the new look. If you edited any of these files, `npx adire-ui diff segmented-control switch badge tabs tabs-nav` shows what changed first.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`d4d2992`](https://github.com/Timonwa/adire-ui/commit/d4d2992bf175744cd58a93e31957a64489ad755a) Thanks [@Timonwa](https://github.com/Timonwa)! - A plain `<input type="range">` fills its track up to the thumb in the accent color. Firefox draws the fill itself; elsewhere, set the value as a percentage on `--fill` (`style={{ "--fill": "40%" }}`), and without it the track shows no fill, as before.

- [`1330b3c`](https://github.com/Timonwa/adire-ui/commit/1330b3cfd3e837c66f244c6d6264ae2e845b475e) Thanks [@Timonwa](https://github.com/Timonwa)! - Adire UI ships the bloom, ember, lilac, ocean and slate themes beside the default one. `npx adire-ui theme <name>` installs one and makes it active, and `npx adire-ui theme <name> --no-switch` installs it without switching. Each is a style with its own colors and fonts, generated from a theme builder preset named in its header.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`a97e5dd`](https://github.com/Timonwa/adire-ui/commit/a97e5ddcdaa13b61a4a7e22fcb7129538b0a5672) Thanks [@Timonwa](https://github.com/Timonwa)! - Shared ladders live in `scales` and are named for what they hold. `INTERACTIVE_VARIANTS` and its `InteractiveVariant` type move into `scales`, and Button still exports `INTERACTIVE_VARIANTS`. Card's elevation ladder moves in as `ELEVATION_STEPS`, `Elevation` and `ELEVATION_CLASSES`, and Card still exports `ELEVATION_STEPS`. `SWATCH_TOKENS` is now `SWATCH_COLORS`, `SwatchToken` is `SwatchColor`, and each entry in `SWATCHES` holds its CSS value as `color` in place of `token`. The `Live` type is now `LiveLevel`, matching `LIVE_LEVELS`.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - `useListControls` takes `apiPageSize`, for an API that always returns its own page size, and `sortDescFirst`, the sort values whose first click sorts descending. DataTable's columns take `sortDescFirst` the same way, so "newest first" takes one click.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - Numbers follow a `locale`. ProgressBar, ProgressCircle, Slider, RangeSlider, DataTable and CardGrid take `locale`, which their default text writes numbers in, and the progress components write their percentage through `Intl`, so the sign sits where the language puts it. The list's result count picks its noun through `Intl.PluralRules`. `lib/number.ts` adds `roundNumberToDecimal`, `formatNumberAsPercent`, `formatCountWithNoun` and `parseStringToNumber`, which RangeSlider's field parser now uses, and caches its formatters. `getPagingLabels` and `getListLabels` build the default words in a locale.

- [#120](https://github.com/Timonwa/adire-ui/pull/120) [`31c6a5e`](https://github.com/Timonwa/adire-ui/commit/31c6a5e8227073972a5c942132bf6c166b5ac4dc) Thanks [@Timonwa](https://github.com/Timonwa)! - `Slider` takes an `end` slot, shown beside its value, for something such as a lock or help button.

- [#117](https://github.com/Timonwa/adire-ui/pull/117) [`61583ee`](https://github.com/Timonwa/adire-ui/commit/61583ee354119953d0e39a40c996d8e5d71e7604) Thanks [@Timonwa](https://github.com/Timonwa)! - Add `Slider`, one value on a track that fills up to the thumb, such as a volume, a radius or an opacity. It's a native range, so the keys, form submission and what a screen reader says come from the browser, and it takes the same `label`, `min`, `max`, `step`, `size`, `tone`, `disabled`, `name` and `formatValue` as `RangeSlider`, with `value` and `onValueChange` or `defaultValue`. `RangeSlider` now reads its track and thumb sizes from the same `SLIDER_SIZES` in `scales`, and a plain range reads its sizes and colors from `--slider-*` variables, with its look unchanged.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`3d5bdcc`](https://github.com/Timonwa/adire-ui/commit/3d5bdccfd6eece8c9ab21671347ab8b9b33f827a) Thanks [@Timonwa](https://github.com/Timonwa)! - Sorts and options have one shape everywhere.

  - `SORT_DIRECTIONS`, the `SortDirection` type and the `Sort` type, `{ columnId, direction }`, live in `scales`. DataTable re-exports `SortDirection`, and `DataTableSort` is `Sort`. `ListSortOrder` and `ListFilterSortOrder` are gone.
  - ListFilterMenu's `sort` takes `options`, `value` (a `Sort`, or `undefined` for the list's own order) and `onValueChange(sort)`, in place of `sortBy`, `sortOrder` and `onValueChange(sortBy, sortOrder)`.
  - `SelectOption` and `SelectOptionGroup` live in `scales`, and Select still exports them. ListFilterMenu's filters and sort, and `useListControls`' filters and `sortOptions`, take `SelectOption` in place of `ListFilterOption` and `ListControlsOption`.
  - `useListControls`: the result's `sort` takes and reports one `Sort` through `value` and `onValueChange`, and is `undefined` when you pass no `sortOptions`. A column's sort state reports `direction` in place of `sortOrder`. `resolve` is now `withData`. The params you fetch with keep `sortBy` and `sortOrder`.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3646539`](https://github.com/Timonwa/adire-ui/commit/36465392e3950eead0eb84ea0d1e85abaefff401) Thanks [@Timonwa](https://github.com/Timonwa)! - Spinner can show its label: `showLabel` puts the words on screen, "Loading…" by default, and `labelPlacement` sets them under the spinner or after it.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`35d8909`](https://github.com/Timonwa/adire-ui/commit/35d89096c56ea539e3c944973966c6d65fa3b432) Thanks [@Timonwa](https://github.com/Timonwa)! - Stepper adds `StepperList` and `StepperItem` for numbered steps that hold any content, such as a how-to's heading, paragraphs, lists and code. Each item numbers itself in a circle joined to the next by a rule, so the parts work as plain children, from MDX too. They carry no progress state; `Stepper` itself is unchanged.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`c49daa4`](https://github.com/Timonwa/adire-ui/commit/c49daa4178f10ae78307b798bc9ec812d4ed4107) Thanks [@Timonwa](https://github.com/Timonwa)! - Each `-story` item lists the Storybook packages it imports, so `add` installs them for development. The MCP server's docs hold every example as code an app can use, in place of the Storybook story.

- [#93](https://github.com/Timonwa/adire-ui/pull/93) [`0e97d29`](https://github.com/Timonwa/adire-ui/commit/0e97d29ff4ed51c619466e589701e131af7520bd) Thanks [@Timonwa](https://github.com/Timonwa)! - Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire UI's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

  - `npx adire-ui init` installs the default theme: the Soft style in gray colors.
  - `npx adire-ui init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. In an app that's already set up, use `npx adire-ui theme <name> --preset <code>`; add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to take only those parts onto the theme you already have.
  - Your theme file is yours to edit; Adire UI never overwrites a theme file you've changed unless you pass `--overwrite`.

- [#174](https://github.com/Timonwa/adire-ui/pull/174) [`e5c38fe`](https://github.com/Timonwa/adire-ui/commit/e5c38fe724f217ce8a17d788fa9a45d6dafdf33c) Thanks [@Timonwa](https://github.com/Timonwa)! - SwatchPicker takes `radius`, from `none` for squares to `full` for circles, its default. `showCheck` draws a check mark on the chosen swatch, along with the ring around it.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`d2ebbab`](https://github.com/Timonwa/adire-ui/commit/d2ebbaba82fc7a68b1fa9f24f3080aec7443622f) Thanks [@Timonwa](https://github.com/Timonwa)! - Fields say when a value is out of range, and keep what was typed when an error appears.

  - **TimeInput and DateInput:** leaving the field with a time or date outside `min` and `max` shows an error with the browser's own message, in the reader's language. An `error` you pass shows instead of it. Both are client components now.
  - **`useRangeMessage`:** a new hook in `state.ts` that gives a native field that message.
  - **Input:** an error that appears on a field with no visible label and no description no longer clears what was typed and loses its focus. `wrapperClassName` always styles the `input-field` box.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`27e3364`](https://github.com/Timonwa/adire-ui/commit/27e33642432ce406e13bd084bd1bf2197d8fc805) Thanks [@Timonwa](https://github.com/Timonwa)! - Timeline is a new component for items in order beside content of your own: the steps of a how-to, numbered, or events by date with `marker="dot"`, and an `icon` on any item in place of its marker. It replaces Stepper's `StepperList` and `StepperItem`: import `Timeline` and `TimelineItem` from `@/ui/composites/timeline` instead, and rename their slots from `stepper-list`, `stepper-item`, `stepper-indicator`, `stepper-separator` and `stepper-content` to `timeline`, `timeline-item`, `timeline-marker`, `timeline-rule` and `timeline-content`. Stepper keeps its flow of finished, current and upcoming steps.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`52d0005`](https://github.com/Timonwa/adire-ui/commit/52d000547340ff04d6a8222872cf9861769eb845) Thanks [@Timonwa](https://github.com/Timonwa)! - Tooltip's `className` now styles the tip, and a new `wrapperClassName` styles the box around the control.

  - **Rename:** a `className` that sized the box in a row, such as `flex-1`, is now `wrapperClassName`.
  - **Slots:** the tip is `tooltip`, and the box around the control is `tooltip-trigger`.
  - **Arrow:** it shows again instead of being cut off at the tip's edge, and takes the tip's own background color.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`9175ef5`](https://github.com/Timonwa/adire-ui/commit/9175ef5cfea3808574784d4fce44f07ab79e90a5) Thanks [@Timonwa](https://github.com/Timonwa)! - Each theme's token file follows the stable W3C Design Tokens format, 2025.10, so tools that read the standard can use it: colors, sizes, durations, shadows, easing curves and gradients are structured values, and every reference names its mode. Where the format holds only part of a value, such as a heading size that follows the window, the CSS is kept beside it.

### Patch Changes

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Accordion's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update accordion` to get them. Nothing else changes.

- [#170](https://github.com/Timonwa/adire-ui/pull/170) [`3b32559`](https://github.com/Timonwa/adire-ui/commit/3b32559e2faaf2a397ba4858bf6bf18800680db2) Thanks [@Timonwa](https://github.com/Timonwa)! - The people in the example stories have African names, to match the rest of the sample text.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - AlertDialog's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update alert-dialog` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Alert's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `live`, `reveal` and `icon` show the defaults they take from `tone`. Run `npx adire-ui update alert` to get them. Nothing else changes.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`c93a369`](https://github.com/Timonwa/adire-ui/commit/c93a369b3261362482e2ca7737008dbe248f7457) Thanks [@Timonwa](https://github.com/Timonwa)! - Alert centers its icon and dismiss button on the first line of text, so a one-line alert no longer shows its icon above the words.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Avatar's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update avatar` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - AvatarGroup's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update avatar-group` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Badge's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update badge` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Banner's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update banner` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Every component in base has a registry description that says what it does in plain words, so it reads clearly where AI tools list Adire UI's components.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Breadcrumbs' props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `linkAs` and `expandLabel` now name their defaults with a `@default` tag. Run `npx adire-ui update breadcrumbs` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The busy state shared by DataTable, CardGrid, PhotoGrid, ListFilterMenu, AlertDialog, Modal and Drawer has a doc comment on each of its exports and props, and a comment above its `data-slot`, so your editor and the docs describe every one. The comment on `useFocusHeldWhileInert` names each argument it reads and the handlers it returns. Run `npx adire-ui update busy-shared` to get them. Nothing else changes.

- [#137](https://github.com/Timonwa/adire-ui/pull/137) [`f0c297c`](https://github.com/Timonwa/adire-ui/commit/f0c297c926b89e7b88782700dba4cdc4bfc893a4) Thanks [@Timonwa](https://github.com/Timonwa)! - Button's stories show a submit button that reads its form's pending state with `useFormStatus`, and DataTable's show where `className` and `tableClassName` land.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`9d5e7cd`](https://github.com/Timonwa/adire-ui/commit/9d5e7cd422c9b7da6cf37243a1afd556d0e4b183) Thanks [@Timonwa](https://github.com/Timonwa)! - Button's and DataTable's registry descriptions say what each does in plain words, so they read clearly where AI tools list Adire UI's components. Button's now names its helper correctly, `getButtonClasses`, and DataTable's no longer says its cells hold one line, since text wraps unless a column sets `nowrap`.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`4be99c9`](https://github.com/Timonwa/adire-ui/commit/4be99c9adc6ac5ccf1176317295eeb23d23d66a9) Thanks [@Timonwa](https://github.com/Timonwa)! - Button's props, types and exports each have a doc comment saying what they're for, so your editor and the props and exports tables on its docs page describe every one. Run `npx adire-ui update button` to get them, merged into your copy if you've edited it. The component's behavior doesn't change.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`41a0740`](https://github.com/Timonwa/adire-ui/commit/41a07405863ed84c542fcef75ece882e3775d9f1) Thanks [@Timonwa](https://github.com/Timonwa)! - Joined `solid` and `soft` buttons in a ButtonGroup have a clear line between them, and a button's shadow no longer falls on the one beside it.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Card's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update card` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - CardGrid's props, types and exports each have a doc comment saying what they're for, matching DataTable's where the two behave the same, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `empty` now names its default with a `@default` tag. The `@adire-ui-firebase/card-grid` twin gets the same comments, with its cursor paging described as it works. Run `npx adire-ui update card-grid`, or `npx adire-ui update @adire-ui-firebase/card-grid` for the twin, to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Checkbox's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update checkbox` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Chip's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update chip` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - ChoiceSwitch's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update choice-switch` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - `cn`'s doc comment says what it takes and how it resolves clashing Tailwind CSS classes, so your editor and the cn docs page describe it. Run `npx adire-ui update cn` to get it. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`112c2e9`](https://github.com/Timonwa/adire-ui/commit/112c2e9b1778f39a9b952b760afbd63b006f91fa) Thanks [@Timonwa](https://github.com/Timonwa)! - `cn` now knows the theme's own classes, so it stops dropping the wrong one: `text-control` merges as a font size, not a color, so a field given a text color keeps its 16px size and iOS no longer zooms in on focus; `shadow-1` to `shadow-4` and the named shadows merge as shadows; and the theme's easings, animations and `duration-fast`, `duration-base` and `duration-slow` merge with their kind. An earlier `leading-*` now survives a later font size, as in Tailwind CSS v4. Run `npx adire-ui update cn` to get it.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`7b77fd2`](https://github.com/Timonwa/adire-ui/commit/7b77fd262932cc106af04f634275771f2b9a4c85) Thanks [@Timonwa](https://github.com/Timonwa)! - Combobox's arrow keys open the list on the first or last option that can be chosen, and typing moves to the first match that can be chosen, so a disabled option is never the active one. FileUpload no longer submits a file it refused, and a disabled FileUpload no longer invites the reader to drop files.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`c0a461b`](https://github.com/Timonwa/adire-ui/commit/c0a461b9ea16e26fca5cc636bf505333eec625e6) Thanks [@Timonwa](https://github.com/Timonwa)! - Menu, Popover, DataTable, Stepper, ThemeModeToggle and Tooltip compile in a new Vite app, whose build stops on an unused import or on `process` without Node.js's types. Menu and Popover also show their warning about a trigger that isn't an element, which never appeared in a Vite app.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Every composite, and the shared files they install with, has a registry description that says what it does in plain words, so it reads clearly where AI tools list Adire UI's components. The CardGrid, Pagination and shared paging twins in the Firebase registry have new descriptions too. The `scales` description and `InputGroup`'s doc comment name the library Adire UI.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`42c0b0e`](https://github.com/Timonwa/adire-ui/commit/42c0b0e22aed8b9307d5a29d51a09c191577659a) Thanks [@Timonwa](https://github.com/Timonwa)! - DataTable's props, types and exports, and the paging and busy props it shares with CardGrid, each have a doc comment saying what they're for, so your editor and the props and exports tables on its docs page describe every one. Props whose default is set in a part they're passed to now name it with a `@default` tag. Two types that showed the wrong description, `DataTableLayout` and `DataTableRadius`, now describe themselves. Run `npx adire-ui update data-table` to get them, merged into your copy if you've edited it. The component's behavior doesn't change.

- [#137](https://github.com/Timonwa/adire-ui/pull/137) [`6478d21`](https://github.com/Timonwa/adire-ui/commit/6478d21b42d00fb3a3a3caecad3ee8eef3b26821) Thanks [@Timonwa](https://github.com/Timonwa)! - DataTable, DataTableSkeleton and CardGrid fill their container's width inside a flex layout too, where they used to shrink to their content.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`50ff27f`](https://github.com/Timonwa/adire-ui/commit/50ff27feff00d808b0eece8474a51be47b32d97c) Thanks [@Timonwa](https://github.com/Timonwa)! - DataTable's checkboxes and row actions no longer paint over other parts of the page that overlap the table, such as a sticky bar or an open menu. Run `npx adire-ui update data-table` to get the fix.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`6f0b0eb`](https://github.com/Timonwa/adire-ui/commit/6f0b0ebfe30c8254119cac14a9d44d0219861a29) Thanks [@Timonwa](https://github.com/Timonwa)! - The default theme's `--bg-subtle` is a step down from raised surfaces in light mode (`--color-base-100`), so a subtle fill, such as a hover or a quiet panel, shows on a card instead of nearly matching it.

- [#181](https://github.com/Timonwa/adire-ui/pull/181) [`d815270`](https://github.com/Timonwa/adire-ui/commit/d8152708ae2284daf46221ec0a501364ed9454bb) Thanks [@Timonwa](https://github.com/Timonwa)! - Every component, hook, and helper has clearer doc comments and Storybook descriptions, and the descriptions you see in the component list and the MCP server say what each one does today. Only text changed, so nothing in your app behaves differently.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Drawer's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update drawer` to get them. Nothing else changes.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - Drawer visibly slides in and out: it takes the slow motion step, eases out on the way in and in-and-out on the way back, and no longer fades while it moves. The scrim behind it fades over the same time.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - EmptyState's props, types and exports each have a doc comment saying what they're for, and its panel has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update empty-state` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - ErrorState's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update error-state` to get them. Nothing else changes.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`1404f7d`](https://github.com/Timonwa/adire-ui/commit/1404f7d39322f2e0c65880825088d82ff2742f93) Thanks [@Timonwa](https://github.com/Timonwa)! - Components type-check in an app whose `tsconfig.json` sets `lib` to ES2020, as some starters do.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Field's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update field` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`41a0740`](https://github.com/Timonwa/adire-ui/commit/41a07405863ed84c542fcef75ece882e3775d9f1) Thanks [@Timonwa](https://github.com/Timonwa)! - Text in a field no longer runs under its icon or button.

  - **NativeSelect and SearchInput:** the text starts after the icon at the field's start.
  - **PasswordInput and SearchInput:** long text stops before the show or clear button at every size. The room comes from a new constant, `FIELD_BUTTON_ROOM_CLASSES`.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`cdf327b`](https://github.com/Timonwa/adire-ui/commit/cdf327badbae566de0fbbd5b89db5e59a5dfa91b) Thanks [@Timonwa](https://github.com/Timonwa)! - An error that appears on a NativeSelect, InputGroup, PasswordInput, SearchInput or Select with no visible label and no description no longer rebuilds the field, so it keeps its focus and what was typed. Each one always has its outer box.

- [#179](https://github.com/Timonwa/adire-ui/pull/179) [`a1e0221`](https://github.com/Timonwa/adire-ui/commit/a1e0221ed9c93c5bbec0e1d8f82b59e448a40db5) Thanks [@Timonwa](https://github.com/Timonwa)! - Switch, Radio, RadioGroup, ChoiceCard, SegmentedControl, and NativeSelect go on showing the value your app holds after their form is reset. When you controlled one with `checked` or `value`, a reset put it back to what it first showed, so the form submitted a choice your app no longer held. NativeSelect also keeps the sent choice in a form with a React `action` that passes it back as `defaultValue`. It used to go back to the choice it started with.

  `useCheckedAfterReset` does the same for a native checkbox or radio in your own component. ChoiceCard and SegmentedControl are client components now.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Fieldset's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update fieldset` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`dc7fc18`](https://github.com/Timonwa/adire-ui/commit/dc7fc18c0b1e7f405c1a403216196826f48c1170) Thanks [@Timonwa](https://github.com/Timonwa)! - `@adire-ui-firebase/pagination` adds `showEdges` and `disabled`, as Adire UI's own Pagination does.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3646539`](https://github.com/Timonwa/adire-ui/commit/36465392e3950eead0eb84ea0d1e85abaefff401) Thanks [@Timonwa](https://github.com/Timonwa)! - Focus returns to the same control after every wait, not only the first, when a table, grid, dialog or list goes busy again from the same button.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`0c7c915`](https://github.com/Timonwa/adire-ui/commit/0c7c91536670845e0459593aea90827d191b4fc0) Thanks [@Timonwa](https://github.com/Timonwa)! - Every item now lists each Adire UI item its files import directly, where some listed only part of them and relied on the rest arriving through another item. Installs fetch the same files as before.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - IconButton's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update icon-button` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - IconTile's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update icon-tile` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Image's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update image` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`5334d01`](https://github.com/Timonwa/adire-ui/commit/5334d012b106e657488be5b33b8de33aedc52212) Thanks [@Timonwa](https://github.com/Timonwa)! - Image's fallback keeps a picture's shape when `aspect` isn't set. It takes the shape of `width` and `height`, or 16 by 9 without them, where before it shrank to the height of its own content.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Input's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update input` to get them. Nothing else changes.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`44a5a02`](https://github.com/Timonwa/adire-ui/commit/44a5a02c39661ee6562b74b0e7b6470695569848) Thanks [@Timonwa](https://github.com/Timonwa)! - A `<kbd>` reads as a keycap: a fixed-height raised key with a heavier bottom border, centered mono text in the heading color, and medium corners, sitting on the line in prose. Button's stories add `linkAs` on a download link, `className` overriding the size's padding, and `getButtonClasses` on a file input's label.

- [#163](https://github.com/Timonwa/adire-ui/pull/163) [`87e7d6e`](https://github.com/Timonwa/adire-ui/commit/87e7d6e8bbd4cf1ae105650e2fddfe162f3893ee) Thanks [@Timonwa](https://github.com/Timonwa)! - PhotoGrid's and Lightbox's `labels` props name their English defaults, and ThemeModeToggle's doc comment says to pass `mode` and `onModeChange` to control the mode yourself.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Label's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update label` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Lightbox's props, types and exports each have a doc comment saying what they're for, including the English default of every word in `labels`, so your editor and the docs page describe every one. Run `npx adire-ui update lightbox` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Link's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update link` to get them. Nothing else changes.

- [#168](https://github.com/Timonwa/adire-ui/pull/168) [`3998f25`](https://github.com/Timonwa/adire-ui/commit/3998f25cbb7cb9e346a2d85937ec8b19c94ed247) Thanks [@Timonwa](https://github.com/Timonwa)! - An external Link with its own `target`, such as `_self`, no longer tells screen readers that it opens in a new tab.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - `useListControls`, `getFilterValues` and every type in `list-controls` each have a doc comment saying what they're for, including each option and return field, with `@default` tags for the defaults set inside the hook, so your editor and the docs page describe every one. Run `npx adire-ui update list-controls` to get them. Nothing else changes.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`eba22ea`](https://github.com/Timonwa/adire-ui/commit/eba22ea1ac1abe12692af9e0efed57c30d76c4c0) Thanks [@Timonwa](https://github.com/Timonwa)! - The `list-controls` item's description now says it can be used on its own, for a list you build yourself, as well as with DataTable.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - ListFilterMenu's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `label` now names its default, "Filter and sort" or "Filter", with a `@default` tag. Run `npx adire-ui update list-filter-menu` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - `LiveText`'s doc comment says what it's for in plainer words. Run `npx adire-ui update live-shared` to get it. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - LoadingState's props, types and exports each have a doc comment saying what they're for, and its panel has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update loading-state` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Menu's props, types and exports, and each field of `MenuAction`, have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `MenuAction`'s `tone` shows that it defaults to `neutral`. Run `npx adire-ui update menu` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - Meter's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `amountLabel` and `overLabel` now name their default wording with a `@default` tag. Run `npx adire-ui update meter` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`41a0740`](https://github.com/Timonwa/adire-ui/commit/41a07405863ed84c542fcef75ece882e3775d9f1) Thanks [@Timonwa](https://github.com/Timonwa)! - Modal's close button has a row of its own when there's no `title` or `header`, so content never scrolls under it, and nothing is painted behind it, so it suits a panel with a background of yours. A `title` keeps its padding with `padded={false}`.

  CommandMenu's close button sits beside its search field, and `labels.close` sets its name.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - The modal panel AlertDialog, Modal and Drawer share has a doc comment on each of its exports and props, with the default of each shared prop such as `width`, `radius` and `closeLabel`, and a comment above each `data-slot`, so your editor and the docs pages describe every one. The comment on `useModalDialog` names each argument it reads and when it calls `onOpenChange`. Run `npx adire-ui update modal-dialog` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Modal's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update modal` to get them. Nothing else changes.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`a93f1d9`](https://github.com/Timonwa/adire-ui/commit/a93f1d9009ea6ce6f493dffa1d0130b67e565a41) Thanks [@Timonwa](https://github.com/Timonwa)! - Modal's `header` and Drawer's `description` use the full width under the title and the close button, instead of stopping short of the button. A Modal with a `header` and no `title` keeps the button beside it.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - NativeSelect's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update native-select` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The helpers in `number.ts` and their option types each have a doc comment saying what they're for, with a `@default` tag on `decimals`, so your editor and the number docs page describe every one. Run `npx adire-ui update number` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`41a0740`](https://github.com/Timonwa/adire-ui/commit/41a07405863ed84c542fcef75ece882e3775d9f1) Thanks [@Timonwa](https://github.com/Timonwa)! - Every form field shows the same focus ring and the same error. Combobox, InputGroup, Listbox and FileUpload take theirs from the same place as Input, so Combobox keeps its red border while you type in it, and a frame reacts to hover as a plain field does. An error on RadioGroup or CheckboxGroup outlines its radios and checkboxes too, not only its message. A Checkbox or Switch in error shows its focus ring.

  The constants are `FIELD_FOCUS`, `FIELD_FRAME`, `CHOICE_INVALID`, `CHOICE_INVALID_PEER` and `CHOICE_GROUP_INVALID` in `scales.ts`, and `--shadow-focus` in the forms stylesheet.

  The `outline` look is a utility of its own, `field-outline`, named in both field variant maps and used by a bare `<input>`. Code's `soft` look is `code-soft`.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Overlay's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update overlay` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - The overlay hooks Popover, Tooltip and Menu share each have a doc comment saying what they're for, and `AnchoredPanelOptions` shows the default of each option, so your editor and the docs describe every one. The comments on `useAnchoredPanel`, `useDismiss`, `useEscapeKey` and `useReturnFocus` also name each option the hook reads. Run `npx adire-ui update anchor dismiss focus` to get them.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Pagination's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `linkAs` and `labels` now name their defaults with a `@default` tag, and `PAGINATION_VARIANTS` describes all four shapes. The Firebase twin, `@adire-ui-firebase/pagination`, gets the same comments, written for its cursor paging. Run `npx adire-ui update pagination`, or `npx adire-ui update @adire-ui-firebase/pagination`, to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The paging DataTable and CardGrid share has a doc comment on `usePaging`, `PageBar` and every field of their props and of the `Paging` result, and a comment above each `data-slot`, so your editor and the docs describe every one. `usePaging`'s own comment now sits on the hook, where your editor shows it. The Firebase twin, `@adire-ui-firebase/paging`, gets the same comments, written for its cursor paging. Run `npx adire-ui update paging`, or `npx adire-ui update @adire-ui-firebase/paging`, to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - PasswordInput's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update password-input` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - PhotoGrid's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update photo-grid` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`52d0005`](https://github.com/Timonwa/adire-ui/commit/52d000547340ff04d6a8222872cf9861769eb845) Thanks [@Timonwa](https://github.com/Timonwa)! - Popover's `arrow` shows again instead of being cut off at the panel's edge, with the panel's own border and background color. It points at the button, however the panel is lined up with it, and so does Tooltip's.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Popover's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update popover` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - ProgressBar's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update progress-bar` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Radio's and RadioGroup's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Radio's `tone` and `size` show that they default to the group's. Run `npx adire-ui update radio` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - RangeSlider's props, types, exports and helpers each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `step` now names its default, about 1% of the span, with a `@default` tag. Run `npx adire-ui update range-slider` to get them. Nothing else changes.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`878dec2`](https://github.com/Timonwa/adire-ui/commit/878dec2eebe451d0d355293ac906b51ffa7f1244) Thanks [@Timonwa](https://github.com/Timonwa)! - Combobox with `multiple` keeps the highlight on the option you just chose. It used to jump to another option when you had typed to find it, so pressing Enter again changed the wrong one. Screen readers now hear when a chosen value is taken off, such as "Eleko removed", and the new `removed` label sets those words. FileUpload, NavigationMenu and Splitter now take a `ref`, which they used to ignore.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - `useMergedRefs` and `keepFocusNearby` in `refs.ts` each have a doc comment saying what they take and what they do, so your editor and the refs docs page describe them. Run `npx adire-ui update refs` to get them. Nothing else changes.

- [#117](https://github.com/Timonwa/adire-ui/pull/117) [`395edf6`](https://github.com/Timonwa/adire-ui/commit/395edf6291109d1a8824a0cfaa1241e5babc8b0c) Thanks [@Timonwa](https://github.com/Timonwa)! - A Drawer slides in from its own edge in right to left, and a plain range fills from the right, on a page that sets `dir="rtl"`. Both rules used `:dir(rtl)`, which a production build can rewrite into a list of languages that such a page never matches; they now read the `dir` attribute.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Every ladder, class map and type in `scales.ts` has a doc comment saying what it's for, so your editor and the scales docs page describe every one. Run `npx adire-ui update scales` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - SearchInput's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update search-input` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - SegmentedControl's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update segmented-control` to get them. Nothing else changes.

- [#175](https://github.com/Timonwa/adire-ui/pull/175) [`1071b3d`](https://github.com/Timonwa/adire-ui/commit/1071b3d89937bd82a45222c7e6d70ff1c3a56cdc) Thanks [@Timonwa](https://github.com/Timonwa)! - Choosing a half-hidden option in SegmentedControl now scrolls all of it into view, when the row is too long for its space, such as on a phone, and you pass `onValueChange`. It used to stay cut off at the edge.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Select's props, types and exports, and each field of `SelectOption` and `SelectOptionGroup`, have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update select` to get them. Nothing else changes.

- [#178](https://github.com/Timonwa/adire-ui/pull/178) [`1793b52`](https://github.com/Timonwa/adire-ui/commit/1793b52993f2e828e3ee09bb3de6d393f8864072) Thanks [@Timonwa](https://github.com/Timonwa)! - Select submits the option it shows after its form is reset. In a form with a React `action` that passes the sent choice back as `defaultValue`, the field showed that choice but sent an empty value the next time.

- [#105](https://github.com/Timonwa/adire-ui/pull/105) [`959ead7`](https://github.com/Timonwa/adire-ui/commit/959ead793de9641fccac647f544b98971a1430cf) Thanks [@Timonwa](https://github.com/Timonwa)! - Select's typeahead times each key with the key event's own `timeStamp` instead of `Date.now()`, so an app whose lint enforces React's purity rule accepts the file as installed, as Menu already does.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Separator's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update separator` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`41a0740`](https://github.com/Timonwa/adire-ui/commit/41a07405863ed84c542fcef75ece882e3775d9f1) Thanks [@Timonwa](https://github.com/Timonwa)! - Every look is written once, in `scales.ts`, so a change there reaches every component that uses it.

  - **Looks and tones:** `solid`, `surface`, `soft` and `outline` come from one set of tone maps on buttons, badges, tags, chips, cards, alerts and form fields. The parts are exported too: `SOLID_TONE_CLASSES`, `TINT_TONE_CLASSES`, `BORDER_TONE_CLASSES`, `TEXT_TONE_CLASSES` and `TINT_HOVER_TONE_CLASSES`.
  - **Form fields:** the label, description, error, refused border, frame and end icon each have one constant, such as `FIELD_LABEL` and `FIELD_INVALID`. Checkbox, Radio, Switch and ChoiceSwitch share theirs, such as `CHOICE_LABEL_CLASSES`.
  - **Everything else used in three or more components:** titles, panel headers, navigation items, option groups, arrows that turn, slider and switch thumbs, forced colors, and the text and icon size tables.
  - **Status icons:** Alert, AlertDialog, ErrorState and Toast draw theirs from one new file, `status-icons-shared.tsx`, which installs with them.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Skeleton's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update skeleton` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Slider's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `defaultValue` now names its default, `min`, with a `@default` tag. Run `npx adire-ui update slider` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`5a6e171`](https://github.com/Timonwa/adire-ui/commit/5a6e171ce5ef502016ca40cdd08ae870681fb49d) Thanks [@Timonwa](https://github.com/Timonwa)! - Button's and DataTable's parts each have a one-line comment above their `data-slot` saying what the part is, so you can see which slot to target in your `overrides.css` without reading the markup. Run `npx adire-ui update button data-table` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Spinner's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update spinner` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The panel EmptyState, LoadingState and ErrorState share has a doc comment on each of its props, types and exports, and a comment above each `data-slot`. `size`, `variant`, `radius` and `live` show their defaults in each component's props table. Run `npx adire-ui update state-shared` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Stepper's props, types and exports, including StepperList and StepperItem, each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `linkAs` now names its default with a `@default` tag. Run `npx adire-ui update stepper` to get them. Nothing else changes.

- [#167](https://github.com/Timonwa/adire-ui/pull/167) [`f180938`](https://github.com/Timonwa/adire-ui/commit/f180938d20cfa95249e01b8d1e28261f5ca83562) Thanks [@Timonwa](https://github.com/Timonwa)! - Stories that only test behavior carry a `behavior` tag, which keeps them out of the docs page. To hide them from your own Storybook's sidebar too, add `tags: { behavior: { defaultFilterSelection: "exclude" } }` to its `main.ts`.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`b3685cb`](https://github.com/Timonwa/adire-ui/commit/b3685cb51f1ef6e8305b38c7316a93ecbb534c63) Thanks [@Timonwa](https://github.com/Timonwa)! - The Drawer and Tabs navigation story items now have the same title pattern as the others, "Drawer — Storybook story" and "Tabs navigation — Storybook story", and the Tabs navigation item is titled "Tabs navigation".

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - SwatchPicker's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update swatch-picker` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - `SwatchKey`, `SwatchToken` and `SWATCH_TOKENS` in `scales.ts` each have a doc comment saying what they're for, so your editor and SwatchPicker's docs page describe them. Run `npx adire-ui update scales` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Switch's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update switch` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Tabs' props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `defaultValue` now names its default, the first tab that isn't disabled, with a `@default` tag. Run `npx adire-ui update tabs` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - TabsNav's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `linkAs` now names its default with a `@default` tag. Run `npx adire-ui update tabs-nav` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The tone, size and orientation types, class helpers and badge wrapper that Tabs and TabsNav share each have a doc comment saying what they're for, and the badge's part has a comment above its `data-slot`. Run `npx adire-ui update tabs-shared` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Tag's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update tag` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Textarea's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update textarea` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - ThemeModeProvider's props, types and hooks (`useThemeMode` and `useOptionalThemeMode`) each have a doc comment saying what they're for, so your editor and the docs page describe every one. Run `npx adire-ui update theme-mode-provider` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - ThemeModeScript's props, types and helpers (`MODE_STORAGE_KEY`, `readStoredMode`, `readSystemMode`, `setModeAttribute` and `applyMode`) each have a doc comment saying what they're for, so your editor and the docs page describe every one. Run `npx adire-ui update theme-mode-script` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`79566a2`](https://github.com/Timonwa/adire-ui/commit/79566a243738ff34bb54aaa4acdb2314e6001180) Thanks [@Timonwa](https://github.com/Timonwa)! - ThemeModeToggle's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update theme-mode-toggle` to get them. Nothing else changes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Toast's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update toast` to get them. Nothing else changes.

- [#173](https://github.com/Timonwa/adire-ui/pull/173) [`52d0005`](https://github.com/Timonwa/adire-ui/commit/52d000547340ff04d6a8222872cf9861769eb845) Thanks [@Timonwa](https://github.com/Timonwa)! - Toast exports `TOAST_POSITIONS`, the values its `position` takes.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - Tooltip's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. Run `npx adire-ui update tooltip` to get them. Nothing else changes.

- [#166](https://github.com/Timonwa/adire-ui/pull/166) [`34e1bf0`](https://github.com/Timonwa/adire-ui/commit/34e1bf048a498b00903d7ea2e6b216df85eb2698) Thanks [@Timonwa](https://github.com/Timonwa)! - Tooltip no longer shows after a tap when the window loses and regains focus, such as when the reader switches tabs and comes back.

- [#159](https://github.com/Timonwa/adire-ui/pull/159) [`63b955f`](https://github.com/Timonwa/adire-ui/commit/63b955f97ccf5c50a0e857d549146af7fe0eef7e) Thanks [@Timonwa](https://github.com/Timonwa)! - The `cn`, `number` and `scales` registry descriptions say what each helper does in plain words, so they read clearly where AI tools list Adire UI's items.
