---
"adire-ui-registry": minor
---

SwatchPicker, Avatar and the theme mode parts gain the options apps ask for most.

- SwatchPicker takes `swatches` with any colors, each of which can be `disabled`, plus `defaultValue`, `disabled` and `columns` for a grid. `onValueChange` is now optional, since the picker keeps its own state without `value`. The swatches are one Tab stop, and the arrow keys, Home and End move between them.
- ThemeModeProvider adds `toggleMode`, `resetMode` and `systemMode` to what `useThemeMode` returns. `forcedMode` shows one mode without changing the saved choice, and `suppressTransitions` switches every color at once. `setMode` also takes a function of the current choice, and `storage` saves the choice somewhere other than `localStorage`. The `ThemeModeUpdate` and `ThemeModeStorage` types describe them.
- ThemeModeScript's file adds `saveMode` and `clearStoredMode`, and `applyMode` and `readStoredMode` take a storage as their last argument.
- Avatar takes `href`, which makes it a link, and `allowedTones`, the tones `tone="auto"` picks from. `getAvatarToneFromName` takes the same list as a `tones` option, and `AVATAR_TONES` and `AvatarPickedTone` name the word set.
- `readSystemMode` and `setModeAttribute` are safe to call on the server, where they read light and set nothing.
