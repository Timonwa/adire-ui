# Adire UI docs

Adire UI is a component registry for React and Tailwind CSS v4. The shadcn CLI copies each component into your app as source you own, and every component styles itself from your theme's tokens, so one set of components takes a different look in every project.

Adire works with any React framework — Next.js, React Router, Remix, Vite or your own setup. The components are the same everywhere; a few setup steps, such as connecting your router or placing the dark-mode script, differ depending on the framework you use. The guides show those steps with examples: follow the one closest to your framework.

These guides cover what you can't learn from reading a component's code or installing it.

## Guides

- **[Getting started](getting-started.md)** — connect the registry, install a theme and your first component, load the stylesheet, set your router, and turn on dark mode.
- **[Components](components.md)** — what's in the library, how installing and reinstalling work, the prop words every component shares, the types you can build on, and where to see each component working.
- **[Theming](theming.md)** — change the look without editing Adire's files: your own `overrides.css`, switching themes, making your own, fonts, light and dark, and design tokens.

## Easy to miss

A few things matter from the first install and aren't visible from the code:

- **Your router is set once, near the root of your app.** Wrap the app in `LinkProvider` so every Button, Card and Breadcrumb navigates without a full page reload. How you pass it depends on your router: for example, Next.js's `Link` works as it is, while React Router's takes `to` instead of `href` and needs a two-line wrapper. Setting it inside `link.tsx` doesn't last: the next install puts the file back. See [Set your router](getting-started.md#set-your-router).
- **Your style changes live in your own `overrides.css`**, imported by `globals.css` right after the theme. The registry never ships that file, so no install can overwrite it. See [Your own overrides](theming.md#your-own-overrides).
- **A reinstall with `--overwrite` puts Adire's version of a file back.** Edit a component if you need to, but expect to redo the edit after reinstalling it or anything that depends on it. See [Installing and reinstalling](components.md#installing-and-reinstalling).
- **`ThemeScript` goes in `<head>`**, so a dark-mode visitor never sees a white flash. The details depend on your framework: for example, an app rendered on the server, such as Next.js, adds `suppressHydrationWarning` to `<html>`, while a client-only app, such as Vite, puts the script straight into `index.html`. See [Turn on dark mode](getting-started.md#turn-on-dark-mode).
- **Themes don't load fonts.** They read the font variables your font loader sets, and fall back to system fonts otherwise. See [Fonts](theming.md#fonts).
