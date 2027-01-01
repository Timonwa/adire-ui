<div align="center">
  <h1>Adire UI</h1>
  <b>React components you own, for Tailwind CSS v4.</b>
  <br/><br/>

<a href="https://www.npmjs.com/package/adire-ui"><img alt="npm" src="https://img.shields.io/npm/v/adire-ui?style=flat-square&label=adire-ui" /></a> <a href="https://github.com/Timonwa/adire-ui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Timonwa/adire-ui/actions/workflows/ci.yml/badge.svg" /></a> <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" /></a> <a href="https://storybook.adire-ui.com/"><img alt="Storybook" src="https://img.shields.io/badge/Storybook-live-FF4785?style=flat-square&logo=storybook&logoColor=white" /></a>

</div>

---

Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look. One command sets it up in your app, and another adds a component as a file you can read and change.

- **You own the components.** They're files in your app. When Adire UI changes one, `npx adire-ui update` merges the change into your copy and keeps your edits.
- **One theme file sets the look.** It holds the colors, corners, spacing, type, shadows, and motion. Pick a theme Adire UI ships, or make your own in the [theme builder](https://www.adire-ui.com/builder).
- **Accessibility is built in and tested.** The components are built and tested to meet WCAG 2.2 AA, in light, dark, and high contrast, and in right-to-left languages.
- **It works in any React app.** Setup recognizes Next.js, Vite, React Router, TanStack Start, and Astro, monorepos included, and gives you the steps for anything else.

[FEATURES.md](FEATURES.md) has the full list of what it does.

## Requirements

- Node.js 22 or later.
- A React app on React 19.2 or later, with TypeScript.
- Tailwind CSS v4. Setup adds it for you in the frameworks it recognizes.

## Quickstart

In your app's folder, set up Adire UI:

```bash
npx adire-ui init
```

Then add a component:

```bash
npx adire-ui add button
```

Each command lists the files it will create or change, and asks before it writes anything. Now use the component:

```tsx
import { Button } from "@/ui/base/button";

export function PatternActions() {
  return <Button>Save the pattern</Button>;
}
```

With another package manager, run `pnpm dlx adire-ui`, `yarn dlx adire-ui`, or `bunx adire-ui` instead of `npx adire-ui`.

## Documentation

- [Installation](https://www.adire-ui.com/docs/get-started/installation): set up Adire UI, step by step for each framework.
- [Components](https://www.adire-ui.com/docs/components): every component, with live examples and its props.
- [Theming](https://www.adire-ui.com/docs/theming): what's in a theme file, and how to make your own.
- [CLI](https://www.adire-ui.com/docs/cli): every command and its options.
- [Storybook](https://storybook.adire-ui.com/): every component in every variant and state.

## Support

Ask questions and share ideas in [GitHub discussions](https://github.com/Timonwa/adire-ui/discussions), and report bugs in [issues](https://github.com/Timonwa/adire-ui/issues). Report a vulnerability privately, as [SECURITY.md](SECURITY.md) describes.

## Contributing

Bug reports and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, checks, and how to add a component. Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE). Some icons come from Lucide, under the ISC license; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
