---
"adire-ui-registry": minor
"adire-ui": minor
---

Nine components take clearer names. Rename the component, its file and item, its types and constants, and its `data-slot` names in your `overrides.css`:

- Dialog → AlertDialog (`alert-dialog`), since it asks one question; Modal keeps its name.
- DataGrid → CardGrid (`card-grid`, and `@adire-ui-firebase/card-grid`), since it lays out cards.
- FieldGroup → Fieldset (`fieldset`); its label slot is now `fieldset-legend`.
- DualToggle → ChoiceSwitch (`choice-switch`).
- IconBadge → IconTile (`icon-tile`).
- UsageMeter → Meter (`meter`).
- AnnouncementBanner → Banner (`banner`).
- ThemeScript → ThemeModeScript (`theme-mode-script`), and ThemeToggle → ThemeModeToggle (`theme-mode-toggle`).

Beside them, `MODE_KEY` is now `MODE_STORAGE_KEY`, `reflectMode` is now `setModeAttribute`, and `THEME_MODES` and `ResolvedThemeMode` sit beside `ThemeMode` in `theme-mode-script`. The browser-only mode file installs as the `adire-ui-mode` item, which `init` adds for you.
