---
"adire-ui": patch
---

`init` sets dark mode up in a setup it doesn't recognize, such as an Rsbuild or Webpack app: it copies `adire-ui-mode.js` into `public/` and lists the `<script>` tag to load first in your page's `<head>`. It used to install ThemeModeScript there, which never runs in an app rendered only in the browser. A Vite app with no `index.html` gets the file too.
