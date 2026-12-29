---
"adire-ui-registry": minor
---

Gradient is removed: Tailwind CSS's gradient classes draw from your theme's ramps directly, such as `bg-linear-to-r from-primary-300 to-primary-500`, and follow every theme change. Two utilities in `index.css` cover what Gradient added: `text-gradient` paints text with the gradient set on it and falls back to the system text color in forced colors, and `bg-ambient` paints the theme's `--gradient-ambient`. Replace `<Gradient preset="primary">` with a `div` and those classes, and `clipText` with `text-gradient`.
