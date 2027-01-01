# Change how Adire UI looks

Pick the smallest change that does the job: a prop, then one use, then one part everywhere, then the theme.

## One use: a prop or className

Try a prop first (`size`, `tone`, `radius`, `variant`). When none fits, pass `className`. It goes on the component's root element and merges through `cn`, so a class you pass wins over the component's own (`className="rounded-none"` beats its radius):

```tsx
<Card className="max-w-md">…</Card>
```

Keep to theme utilities here too (`bg-surface`, `text-muted`, `rounded-lg`), never Tailwind's palette or arbitrary values.

## One part, everywhere: data-slot

Every component names its root with `data-slot="<name>"` and each part `<component>-<part>`, such as `card`, `card-header` and `card-footer`. To restyle a part across the app, target the slot in the app's `overrides.css`:

```css
[data-slot="card-header"] {
  padding-block: calc(var(--spacing) * 6);
}
```

`overrides.css` is the app's own stylesheet, imported after Adire UI's, so its rules win. Read the slot names in the component file, or in the browser's element inspector.

## The whole app: the theme

The theme file, `adire-ui/themes/<theme>.css` beside the app's stylesheet, sets every color, the corner radius, spacing density, type scale, depth and motion, for light, dark and high contrast. It's the app's file to edit:

- Colors: the color ramps (`--color-primary-500`) and the roles built on them (`--accent`, `--bg`, `--text`, `--border`).
- Shape and spacing: `--radius` scales every corner, and `--density` scales the spacing inside components.
- Fonts: set `--font-family`. Themes load no fonts; the app brings its own.

`npx adire-ui theme <name>` switches to another theme Adire UI ships, and `npx adire-ui check` checks a theme declares every variable and passes WCAG AA contrast. The theme builder on Adire UI's website writes a whole theme from a few choices.

## The component itself

The component is the app's file, so editing it works when a prop and a class can't do the job. `npx adire-ui update` later merges Adire UI's changes into an edited file, and marks any line both changed.

## Never edit

- Adire UI's `index.css` and the stylesheets it imports (`base.css`, `forms.css` and the rest in the `adire-ui/` folder): a reinstall replaces them. Put rules in `overrides.css` instead.
- The import order in the app's stylesheet: Tailwind, then `adire-ui/index.css`, then `overrides.css`.
