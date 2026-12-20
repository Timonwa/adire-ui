# Getting started

This guide takes a React and Tailwind CSS v4 app from nothing to a styled, routed component with dark mode, in about five minutes.

Adire works with any React framework. Most steps are the same everywhere; where one depends on your framework — where your root layout lives, how your router's link works, how the dark-mode script loads — the guide gives examples. The code examples use Next.js with a `src/` folder, and each framework-specific step also shows another setup, such as React Router or a Vite app, so you can adapt it to yours.

## Before you start

You need Tailwind CSS v4 and React, and the shadcn CLI, which you run with `npx` so there's nothing to install. Adire ships no runtime package: each component's own npm dependencies, such as `clsx`, are installed by the CLI when you add the component.

## Connect the registry

Your app's `components.json` tells the shadcn CLI where to fetch Adire from and where to put the files. These are the parts Adire relies on:

```jsonc
// components.json
{
  "tailwind": { "css": "src/styles/globals.css" },
  "aliases": {
    "ui": "@/ui",
    "lib": "@/lib",
    "utils": "@/lib/utils/cn",
  },
  "registries": {
    "@adire": {
      "url": "https://raw.githubusercontent.com/Timonwa/adire-ui/main/r/{name}.json",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" },
    },
  },
}
```

- **`registries`** adds Adire as the `@adire` namespace. The repository is private while the library is being built, so the request carries a token: put a fine-grained GitHub personal access token with read access to the repository in `.env.local` as `GITHUB_TOKEN`, and keep it out of version control. When the library goes public, the `headers` go away.
- **`aliases`** decide where files land. Components install under your `ui` alias, in one folder per tier, and helpers under your `lib` alias. With `"ui": "@/ui"` they land in `src/ui/base/` and `src/ui/components/`; the shadcn default, `@/components/ui`, puts them in `src/components/ui/base/` and `src/components/ui/components/` instead, so pick the one that suits your project.
- **`tailwind.css`** is your main stylesheet, the file the CLI adds CSS to.

### In a monorepo

Give the shared UI package its own `components.json`, and point the app's `ui` and `lib` aliases at that package, for example `"ui": "@workspace/ui"` and `"lib": "@workspace/ui/lib"`. Set both: with `lib` left on the app, the helpers (`cn`, `scales`) land in the app while the components in the package import them from the package, and nothing compiles.

Install themes from the shared package — run the command in its folder — because stylesheets land in `src/styles/` of whichever workspace runs it. Components can be installed from either; they always land in the package.

## Install a theme and a component

Install a theme first. It brings the whole stylesheet structure with it, so you do this once per app:

```bash
npx shadcn@latest add @adire/theme-lilac
```

Then add components. Each one pulls in only what it imports — `button` brings `cn` and `scales` and nothing else:

```bash
npx shadcn@latest add @adire/button
```

There are four finished themes — `theme-lilac`, `theme-ocean`, `theme-ember` and `theme-slate` — plus `theme-template` for building your own. A theme is the whole look, not only the colours: it sets the corners, spacing, type and shadows too. See [Theming](theming.md) to compare them or make your own.

## Load the stylesheet

The theme puts Adire's stylesheets in `src/styles/`, and adds one line to your own stylesheet — the file `tailwind.css` names in `components.json`, such as `src/styles/globals.css` — after its other imports, only if it isn't there already. Nothing else in your stylesheet is changed:

```css
/* src/styles/globals.css — yours */
@import "tailwindcss";
@import "./adire.css"; /* added by the install */
```

Keep that line right after Tailwind, and put your own CSS after it. If your stylesheet already imports other files, check the line landed straight after `@import "tailwindcss";` and move it there if not. Then load your stylesheet once, in your root layout or your app's entry file — nothing is styled until you do:

```tsx
// your root layout or entry file, for example src/main.tsx
import "@/styles/globals.css";
```

If your entry file already imports a stylesheet — Vite's starter imports `index.css` — import yours there instead, or Adire's styles never load.

The stylesheets always land in `src/styles/`, because the CLI can't read where a project keeps its CSS. If your code lives at the root rather than in `src/`, move the folder to `styles/` and point `tailwind.css` in `components.json` at it.

To change how anything looks, don't edit these stylesheets — see [Your own overrides](theming.md#your-own-overrides).

## Set your router

Every component that links somewhere inside your app — Button, IconButton, Card, Breadcrumbs, TabsNav, Pagination, Stepper — renders through Adire's `Link`. By default that's a plain `<a>`, which reloads the whole page on every click. Give it your router's link once, with `LinkProvider` near the root of your app, and every one of them navigates client-side.

`LinkProvider` renders your router's link with an `href`, and routers differ in whether their link accepts one. For example, Next.js's `Link` takes `href`, so you pass it straight in:

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import { LinkProvider } from "@/ui/base/link";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LinkProvider component={NextLink}>{children}</LinkProvider>
      </body>
    </html>
  );
}
```

Other routers take `to` instead — for example, React Router and TanStack Router. Give yours a two-line wrapper that passes `href` on as `to`, and put the provider inside your router so the links it renders can reach it:

```tsx
// src/main.tsx (React Router)
import type { AnchorHTMLAttributes } from "react";
import { BrowserRouter, Link as RouterLink } from "react-router";
import { LinkProvider } from "@/ui/base/link";

function Link({
  href = "",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <RouterLink to={href} {...props} />;
}

<BrowserRouter>
  <LinkProvider component={Link}>
    <App />
  </LinkProvider>
</BrowserRouter>;
```

Set it here, not inside `link.tsx`: installing any component that renders Link reinstalls `link.tsx`, and a router set there would be lost. A single link can still use a different component with its `as` prop. Links to other sites use `ExternalLink`, which stays a plain anchor.

## Turn on dark mode

The mode is one attribute, `data-mode`, on `<html>`. Two pieces keep it right:

- **`ThemeScript`** sets the attribute before the page first paints, from the visitor's stored choice or their system setting, so a dark-mode visitor never sees a flash of light. It goes in `<head>`.
- **`ThemeModeProvider`** keeps it current afterwards, and gives a toggle something to call.

The toggle brings both as dependencies, so one command installs all three:

```bash
npx shadcn@latest add @adire/theme-mode-toggle
```

Put both in your root layout, or your app's top-level component. The rest depends on how your framework renders. For example, an app rendered on the server, such as Next.js, adds `suppressHydrationWarning` to `<html>`: `ThemeScript` writes `data-mode` before React takes over, and React would otherwise report the attribute as a mismatch. A client-only app doesn't need it.

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import { LinkProvider } from "@/ui/base/link";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { ThemeScript } from "@/ui/base/theme-script";
import "@/styles/globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeModeProvider>
          <LinkProvider component={NextLink}>{children}</LinkProvider>
        </ThemeModeProvider>
      </body>
    </html>
  );
}
```

Then render the toggle wherever it belongs — `variant="button"` for a navbar, the default segmented control for a settings page:

```tsx
import { ThemeModeToggle } from "@/ui/components/theme-mode-toggle";

<ThemeModeToggle variant="button" />;
```

Both `ThemeScript` and `ThemeModeProvider` take `defaultMode` (`"system"` unless you say otherwise) and `storageKey`. If you change either, give both the same value. `ThemeScript` also takes `nonce`, for a Content Security Policy that only runs inline scripts carrying one. An app with only one mode needs none of this.

**In a client-only app** — for example, a Vite app — React renders after the page has already painted, so `ThemeScript` as a component can't prevent the first light frame. Copy the one-line script it contains, in `theme-script.tsx`, into a `<script>` in `index.html`'s `<head>` instead, and keep `ThemeModeProvider` in your app as above.

## Next steps

- [Components](components.md) — what else is in the library, and the props every component shares.
- [Theming](theming.md) — change the look for your project without editing Adire's files.
