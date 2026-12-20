# Adire UI

Themeable React components for Tailwind CSS v4, installed into your app as source you own.

- **Yours to change.** The shadcn CLI writes each component into your project. There's no package to update and no styles to fight.
- **One library, any look.** Every component reads its colours, corners, spacing and type from your theme, so switching themes restyles the whole app.
- **Any React framework.** Next.js, React Router, Vite or your own setup.

See every component, in every theme, in the [live Storybook](https://adire-ui.vercel.app/).

## Install

Adire is fetched by the shadcn CLI from a registry. Add it to `components.json` in your app:

```jsonc
{
  "registries": {
    "@adire": {
      "url": "https://raw.githubusercontent.com/Timonwa/adire-ui/main/r/{name}.json",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" },
    },
  },
}
```

While the repository is private, set `GITHUB_TOKEN` to a GitHub token with read access to it.

Add a theme, then any component:

```bash
npx shadcn@latest add @adire/theme-lilac
npx shadcn@latest add @adire/button
```

The theme adds `@import "./adire.css";` to your app's stylesheet; load that stylesheet where your app starts, and the component is ready to use. [Getting started](docs/getting-started.md) walks through the rest: your router, dark mode, and where files land.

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

[MIT](LICENSE)
