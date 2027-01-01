---
"adire-ui": patch
---

`adire-ui theme check` names the `css` item when `theme-variables.json` is missing, and `init` in a TanStack Start app without Tailwind CSS adds Tailwind CSS to the stylesheet the root route loads with `?url`, or imports a new one by its path from that route.
