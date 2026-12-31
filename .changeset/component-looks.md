---
"adire-ui-registry": minor
---

Each component's looks and colors now come from what the component is. Blockquote takes `variant`, `line` or a tinted `soft` box, in place of `tone`. Mark has one highlight color and no `tone`. List's `tone` is `primary`, `neutral`, `success` or `danger`. Checkbox, CheckboxGroup and Radio take `primary`, `secondary` or `neutral`, Switch adds `success`, and Spinner takes `auto`, `primary` or `neutral`. ChoiceCard, ChoiceSwitch, Chip and ChipGroup have no `tone` and use your theme's main color. The shared list is `BRAND_TONES`, and `ACCENT_TONE_CLASSES` holds those three.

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
