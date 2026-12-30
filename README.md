<div align="center">
  <h1>Adire UI</h1>
  <b>Accessible React components for Tailwind CSS v4 that install as source you own, styled by a theme you make your own.</b>
  <br/><br/>

<a href="https://www.npmjs.com/package/adire-ui"><img alt="npm" src="https://img.shields.io/npm/v/adire-ui?style=flat-square&label=adire-ui" /></a> <a href="https://github.com/Timonwa/adire-ui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Timonwa/adire-ui/actions/workflows/ci.yml/badge.svg" /></a> <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" /></a> <a href="https://storybook.adire-ui.com/"><img alt="Storybook" src="https://img.shields.io/badge/Storybook-live-FF4785?style=flat-square&logo=storybook&logoColor=white" /></a>

</div>

---

Adire UI's CLI, `npx adire-ui`, writes each component into your project as a file you can read and change, along with everything it depends on. Every component takes its colors, roundness, spacing, type, shadows and motion from CSS variables, so one theme file restyles the whole set.

## Why Adire UI

- **One theme sets the whole look.** Every theme is built on a style: Balanced, or one end of four opposite pairs: Compact or Roomy, Sharp or Soft, Plain or Bold, Crisp or Calm. The style sets the corners, density, type scale, shadows and motion, and the theme adds your colors and fonts in light and dark. `init` installs the default theme, the Soft style in cyan, yellow and slate, and `npx adire-ui theme <name>` switches to any of the [themes Adire UI ships](docs/theming.md#use-a-theme-adire-ui-ships). Make your own in the theme builder and install it with `npx adire-ui theme --preset <code>`, or edit the theme file directly.
- **The code is yours.** Components land in your project as source. `npx adire-ui update` merges Adire UI's changes into the files you've edited, and `npx adire-ui diff` shows what differs from Adire UI's copy.
- **The CLI does the setup.** `npx adire-ui init` detects your framework, import alias and package manager, adds Tailwind CSS v4 where it's missing, and sets light or dark mode before the first paint.
- **Accessibility is tested, not promised.** Every story runs in a browser with Axe, keyboard stories run as tests, and the default theme's color pairs are checked against WCAG AA. `npx adire-ui theme check` runs the same contrast check on your own theme and the CSS you add over it.
- **Light, dark, system and high contrast.** The reader's choice applies with no flash, and every theme strengthens its colors when the device asks for more contrast.
- **Complete components.** DataTable brings its own search, filters, sort, filter chips, announcements and paging, and each part can be replaced or turned off.
- **It fits your app.** Set your router's link and your image component once with `LinkProvider` and `ImageProvider`. Every component takes a `ref` and names its parts with `data-slot`, and form controls submit with any form library or none.

## Requirements

- Node.js 22 or later.
- A React app on React 19.2 or later, with TypeScript. Tailwind CSS v4 is added by `init` if your app doesn't have it.

## Quickstart

Set Adire UI up in your app's folder. `init` installs the default theme:

```bash
npx adire-ui init
# or: pnpm dlx adire-ui init · yarn dlx adire-ui init · bunx adire-ui init
```

Add a component:

```bash
npx adire-ui add button
```

The CLI lists every file it will create or change and asks before writing anything. Then import the component from your project:

```tsx
import { Button } from "@/ui/base/button";

export function MarketActions() {
  return (
    <div className="flex gap-2">
      <Button type="submit">Order cloth</Button>
      <Button href="/patterns" variant="outline">
        See the patterns
      </Button>
    </div>
  );
}
```

## Documentation

- [Getting started](docs/getting-started.md): set Adire UI up, connect your router, and add a light and dark switch.
- [Components](docs/components.md): installing and updating, the props every component shares, styling a part, tables and forms.
- [Theming](docs/theming.md): the styles, the default theme, making your own theme, fonts and overrides.
- [Theme modes](docs/theme-modes.md): light, dark and system mode, the mode toggle, and high contrast.
- [Adire UI's CLI](packages/cli/README.md): every command and option.
- [Storybook](https://storybook.adire-ui.com/): every component, and every style side by side.

## Works with

Adire UI's components use React and Tailwind CSS only, with no framework imports, so they run anywhere React does. `npx adire-ui init` recognizes Next.js, Vite, React Router, TanStack Start and Astro, including a monorepo with a shared UI package, and works with npm, pnpm, Yarn and Bun.

## Server components

A component that needs the browser carries `"use client"`. The rest have none, so in a framework with React Server Components, such as Next.js's App Router, they render on the server. In an app that renders everything in the browser, the distinction doesn't apply.

## Support

Ask questions and report bugs in [GitHub issues](https://github.com/Timonwa/adire-ui/issues). To report a vulnerability privately, see [SECURITY.md](SECURITY.md).

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and adding a component.

## License

[MIT](LICENSE). The icons inside some components come from Lucide, under the ISC license; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
