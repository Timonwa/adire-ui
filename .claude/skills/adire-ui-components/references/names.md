# Names

The naming patterns for Adire UI's components, hooks, and helpers, each with examples from `packages/registry/src/`. Token and CSS variable names are the `adire-ui-theme` skill's.

## Patterns

Each row is one kind of name, its pattern, and real examples.

| Kind                       | Pattern                                           | Examples                                                             |
| -------------------------- | ------------------------------------------------- | -------------------------------------------------------------------- |
| File                       | kebab-case, flat in its tier                      | `search-input.tsx`, `modal-dialog.tsx`                               |
| Shared internals           | `<topic>-shared.tsx`                              | `busy-shared.tsx`, `live-shared.tsx`                                 |
| Firebase twin source       | `<name>-firebase.tsx`, kept when installed        | `data-table-firebase.tsx`, `paging-firebase.tsx`                     |
| Component                  | PascalCase of the file name                       | `SearchInput` in `search-input.tsx`                                  |
| Part                       | component name plus the part                      | `CardHeader`, `AccordionItem`, `DataTableSkeleton`                   |
| Props type                 | `<Component>Props`                                | `ButtonProps`, `CardHeaderProps`                                     |
| Other type                 | a noun, never ending in `Props` or `Type`         | `SelectOption`, `TabsItem`, `PhotoGridLabels`                        |
| Word-set constant          | `UPPER_SNAKE_CASE`, plural                        | `SIZES`, `TONES`, `INTERACTIVE_VARIANTS`, `POPOVER_RADII`            |
| Word-set type              | PascalCase, derived from the constant             | `type Size = (typeof SIZES)[number]`                                 |
| Component's axis type      | `<Component><Axis>`                               | `ButtonSize = Size`, `BadgeTone = Tone`, `DataTableRadius`           |
| Class map                  | `UPPER_SNAKE_CASE` record                         | `RADIUS_CLASSES`, `FIELD_TEXT_CLASSES`, `SURFACE_TONE_CLASSES`       |
| Class getter               | `get<Thing>Classes`                               | `getButtonClasses`, `getTabListClasses`                              |
| Hook                       | `use<Subject>`                                    | `useDismiss`, `useMergedRefs`, `useModalDialog`                      |
| Function                   | starts with a verb                                | `clampNumber`, `keepFocusNearby`, `formatNumberWithLocale`           |
| Handler inside a component | `on<Event>` or `handle<Thing>`                    | `onKeyDown` in `tabs.tsx`, `handlePointerDown` in `range-slider.tsx` |
| Context                    | `<Subject>Context`, provider `<Subject>Provider`  | `ButtonToneContext`, `LinkProvider`                                  |
| Default labels             | `DEFAULT_LABELS`                                  | `{ ...DEFAULT_LABELS, ...labels }` in `photo-grid.tsx`               |
| Generic parameter          | `T`, or a descriptive name once there are several | `Row` in `DataTable<Row>`                                            |
| Unused parameter           | starts with `_`                                   | `(_event) => close()`                                                |
| Root slot                  | `data-slot="<kebab-case export name>"`            | `data-slot="search-input"`                                           |
| Part slot                  | `data-slot="<component>-<part>"`                  | `card-header`, `select-option`, `tabs-panel`                         |
| Registry item              | the file name without its extension               | `@adire-ui/search-input`, `@adire-ui/button-story`                   |
| Firebase item              | the file name without `-firebase`                 | `@adire-ui-firebase/data-table`                                      |

## Props

These are the prop patterns, from AGENTS.md, Naming, with examples.

| Kind                                   | Pattern                                                       | Examples                                                           |
| -------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| A control's one value                  | `value`, `defaultValue`, `onValueChange(value)`               | `Tabs`, `Select`, `Slider`                                         |
| Any other piece of state               | `<thing>`, `default<Thing>`, `on<Thing>Change(thing)`         | `open`, `defaultOpen`, `onOpenChange(open)`; `onPageChange(page)`  |
| Something that happened                | `on` plus the event                                           | `onClose`, `onRetry`, `onDismiss`                                  |
| Native event passed through            | `onChange`                                                    | `Input`, `Checkbox`, `Switch`, `NativeSelect`, `Textarea`, `Radio` |
| Boolean                                | a bare word                                                   | `disabled`, `loading`, `busy`, `striped`, `dismissible`            |
| Shows or hides a part                  | `show*` when hidden by default, `hide*` when shown by default | `showLabel`, `showCount`, `hideClose`                              |
| Visible text or accessible name        | ends in `Label`                                               | `closeLabel`, `clearLabel`                                         |
| A group of labels                      | a `labels` object with a `<Component>Labels` type             | `labels?: Partial<PhotoGridLabels>`                                |
| Slot for content                       | the place it renders                                          | `start`, `end`, `action`, `media`, `actions`                       |
| Render function                        | `render<Thing>`                                               | `renderItem`, `renderSkeleton`                                     |
| Router link for one instance           | `linkAs`                                                      | `Button`, `Card`, `Breadcrumbs`                                    |
| Heading level                          | `headingLevel`, 2 to 6                                        | `CardHeadingLevel = 2 \| 3 \| 4 \| 5 \| 6`                         |
| Returned state that answers a question | starts with `is`, `has`, or `can`                             | `isDirty`, `hasNextPage`                                           |

## Word sets in scales.ts

These are the shared ladders and their types, from `packages/registry/src/lib/scales.ts`. Reuse one before writing a new set; narrow one with `Exclude` or a `satisfies` subset instead of copying it.

| Constant               | Type                 | Words                                                                     | Class maps that read it                                                                                                                                                                                    |
| ---------------------- | -------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SIZES`                | `Size`               | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`                                | `TEXT_CLASSES` and the other `TEXT_*` maps, `ICON_SIZE_CLASSES`, `CHOICE_LABEL_CLASSES`, `CHOICE_BOX_CLASSES`, `FIELD_HEIGHT_CLASSES`, `FIELD_TEXT_CLASSES`, `FIELD_HELPER_CLASSES`, `SLIDER_SIZE_CLASSES` |
| `TONES`                | `Tone`               | `primary`, `secondary`, `neutral`, `success`, `warning`, `danger`, `info` | `SOLID_TONE_CLASSES`, `TINT_TONE_CLASSES`, `BORDER_TONE_CLASSES`, `TEXT_TONE_CLASSES`, `TINT_HOVER_TONE_CLASSES`, `FILL_TONE_CLASSES`                                                                      |
| `BRAND_TONES`          | `BrandTone`          | `primary`, `secondary`, `neutral`                                         | `ACCENT_TONE_CLASSES`                                                                                                                                                                                      |
| `RADIUS_STEPS`         | `Radius`             | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`                | `RADIUS_CLASSES`, `INNER_RADIUS_CLASSES`                                                                                                                                                                   |
| `GAPS`                 | `Gap`                | `none` and the `SIZES` steps                                              | `GAP_CLASSES`, `GAP_PX`                                                                                                                                                                                    |
| `PASSIVE_VARIANTS`     | `PassiveVariant`     | `solid`, `soft`, `outline`                                                | `LABEL_TONE_CLASSES`, `MESSAGE_TONE_CLASSES`, `SURFACE_TONE_CLASSES`                                                                                                                                       |
| `FIELD_VARIANTS`       | `FieldVariant`       | `outline`, `soft`                                                         | `FIELD_VARIANT_CLASSES`, `FIELD_FRAME_VARIANT_CLASSES`                                                                                                                                                     |
| `TABLE_VARIANTS`       | `TableVariant`       | `plain`, `outline`, `bordered`                                            | none, since each table draws its own lines                                                                                                                                                                 |
| `LIVE_LEVELS`          | `LiveLevel`          | `off`, `polite`, `assertive`                                              | `LIVE_ROLES`                                                                                                                                                                                               |
| `PANEL_WIDTHS`         | `PanelWidth`         | the `SIZES` steps                                                         | `PANEL_WIDTH_CLASSES`                                                                                                                                                                                      |
| `SWATCHES`             | `SwatchKey`          | the decorative palette's keys                                             | `SWATCH_COLORS`                                                                                                                                                                                            |
| `LINK_VARIANTS`        | `LinkVariant`        | `plain`, `underline`                                                      | `LINK_VARIANT_CLASSES`                                                                                                                                                                                     |
| `INTERACTIVE_VARIANTS` | `InteractiveVariant` | `solid`, `surface`, `soft`, `outline`, `ghost`, `link`                    |                                                                                                                                                                                                            |
| `ELEVATION_STEPS`      | `Elevation`          | `none`, `1` to `4`                                                        | `ELEVATION_CLASSES`                                                                                                                                                                                        |
| `SORT_DIRECTIONS`      | `SortDirection`      | `asc`, `desc`                                                             |                                                                                                                                                                                                            |

A word list is named `<NOUN>S` or `<NOUN>_STEPS`, and a map from its words to classes `<NOUN>_CLASSES`, so the name says whether you loop over it or index it. `FIELD_BUTTON_SIZE_FOR` maps a field's size to its button's size. `FOCUS_RING`, `FOCUS_RING_INSET`, `FOCUS_RING_PEER`, `DISABLED`, `TARGET_FLOOR`, `PANEL`, and `SCRIM` are class strings with no word set, as are the `FORCED_COLORS_*` constants.

Pick the tone map by what the component is:

- **`LABEL_TONE_CLASSES`** for something that is the tone: a badge, a tag.
- **`MESSAGE_TONE_CLASSES`** for something that carries a tone: an alert.
- **`SURFACE_TONE_CLASSES`** for something the tone sits behind: a banner.
