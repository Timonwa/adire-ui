# Adire UI docs

Adire UI is a component library for React and Tailwind CSS v4. Its CLI, `npx adire`, copies each component into your app as source you own, and every component styles itself from your theme's tokens, so one set of components takes a different look in every project.

Adire works with any React framework — Next.js, React Router, Remix, Vite or your own setup. The components are the same everywhere; a few setup steps, such as connecting your router or placing the dark-mode script, differ depending on the framework you use. The guides show those steps with examples: follow the one closest to your framework.

These guides cover what you can't learn from reading a component's code or installing it.

## Guides

- **[Getting started](getting-started.md)** — set Adire up with `npx adire init`, add your first component, set your router, and add a dark-mode toggle.
- **[Components](components.md)** — what's in the library, how installing and reinstalling work, the prop words every component shares, the types you can build on, and where to see each component working.
- **[Theming](theming.md)** — change the look without editing Adire's files: your own `overrides.css`, switching themes, making your own, fonts, light and dark, and design tokens.

## Easy to miss

A few things matter from the first install and aren't visible from the code:

- **Your router is set once, near the root of your app.** Wrap the app in `LinkProvider` so every Button, Card and Breadcrumb navigates without a full page reload. How you pass it depends on your router: for example, Next.js's `Link` works as it is, while React Router's takes `to` instead of `href` and needs a two-line wrapper. Setting it inside `link.tsx` doesn't last: reinstalling with `--overwrite` puts the file back. See [Set your router](getting-started.md#set-your-router).
- **Your style changes live in your own `overrides.css`**, imported from your own stylesheet after Adire's. Adire never writes to either file, so no update can overwrite them. See [Your own overrides](theming.md#your-own-overrides).
- **A reinstall with `--overwrite` puts Adire's version of a file back.** Edit a component if you need to, but expect to redo the edit after reinstalling it or anything that depends on it. See [Installing and reinstalling](components.md#installing-and-reinstalling).
- **`ThemeScript` sits in `<head>`**, so a dark-mode visitor never sees a white flash. `adire init` puts it there for you — in the root layout of an app rendered on the server, such as Next.js, or as a script in `index.html` for an app rendered only in the browser, such as Vite. If init lists it as a step left for you, add it before anything else in `<head>`. See [Set up Adire](getting-started.md#set-up-adire).
- **Themes don't load fonts.** They read the font variables your font loader sets, and fall back to system fonts otherwise. See [Fonts](theming.md#fonts).
