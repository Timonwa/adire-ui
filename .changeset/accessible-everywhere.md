---
"adire-ui": minor
---

Every component now meets WCAG 2.2 AA in light and dark mode, with increased contrast, in forced colors and right to left. Warning fills (progress bars, usage meters, the switch, slider thumbs, tab underlines) use the warning text color, since the yellow can't reach 3:1 against a light track. The default theme's placeholder, dark muted text and high-contrast borders are a step stronger. Alert and the empty, loading and error states fill in their words after their live region mounts, so screen readers announce them; reinstall them with `npx adire add` to get the new `live-shared` file. Lightbox takes a `labels` prop for its Previous, Next, Close and plugin labels, so an app can translate them. DataTable and DataGrid take an `emptyDescriptionLabel`, announce a page change, and DataTable's list container is a plain `div` rather than a second named landmark. A bare Checkbox, Radio or Switch renders inside a `<label>` that grows its hit area to 24px.
