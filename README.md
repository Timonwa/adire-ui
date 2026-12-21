# Adire UI

Themeable React components for Tailwind CSS v4, installed into your app as source you own.

- **Yours to change.** Adire's CLI writes each component into your project. There's no package to update and no styles to fight.
- **One library, any look.** Every component reads its colours, corners, spacing and type from your theme, so switching themes restyles the whole app.
- **Any React framework.** Next.js, React Router, Vite or your own setup.

See every component, in every theme, in the [live Storybook](https://adire-ui.vercel.app/).

## Install

In your app's folder:

```bash
npx adire init
npx adire add button
```

`init` asks for a theme, sets up whatever your app is missing (Tailwind CSS v4, an `@/` alias, the dark-mode script) and adds one import to your stylesheet. `add` writes the component and everything it needs into your project. [Getting started](docs/getting-started.md) walks through the rest: your router, a dark-mode toggle, and monorepos.

## Docs

| Guide                                      | Read it to                                                    |
| ------------------------------------------ | ------------------------------------------------------------- |
| [Getting started](docs/getting-started.md) | set Adire up in an app, from the first install to dark mode   |
| [Components](docs/components.md)           | see what's included, and how installing, props and types work |
| [Theming](docs/theming.md)                 | change the look without editing Adire's files                 |

## Work on Adire

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a component and the rules a change has to follow.

```bash
pnpm install
pnpm storybook   # every component, live, on localhost:6006
pnpm verify      # types, formatting, themes, contrast, build and tests — all must pass
```

## License

[MIT](LICENSE). The icons inside the components come from Lucide; its licence is in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
