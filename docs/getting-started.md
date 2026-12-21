# Getting started

This guide takes a React app from nothing to a styled, routed component with dark mode, in about five minutes.

Adire works with any React framework. Most steps are the same everywhere; where one depends on your framework — how your router's link works, for example — the guide gives examples. The code examples use Next.js with a `src/` folder, and each framework-specific step also shows another setup, such as React Router or a Vite app, so you can adapt it to yours.

## Before you start

You need a React app with TypeScript. Adire's CLI runs with `npx`, so there's nothing to install first, and it sets up whatever else is missing. Adire ships no runtime package: each component's own npm dependencies, such as `clsx`, are installed when you add the component.

## Set up Adire

Run this in your app's folder:

```bash
npx adire init
```

It asks which theme you want, with Lilac selected, then shows every change it will make and asks once before making them. It works out the rest from your project:

- **Your stylesheet.** It finds the stylesheet that imports Tailwind and adds one line right after Tailwind's import. Nothing else in your stylesheet changes:

  ```css
  /* src/app/globals.css — yours */
  @import "tailwindcss";
  @import "./adire/styles.css"; /* added by init */
  ```

  Adire's stylesheets go in an `adire/` folder beside it. Put your own CSS after that line, so it wins over Adire's.

- **What's missing.** A starter without Tailwind CSS v4, React or an `@/` import alias gets them, set up the way the framework's own guide does it: Vite's plugin in a Vite app, PostCSS in Next.js, an integration in Astro.
- **Dark mode.** It puts `ThemeScript` in your root layout's `<head>`, so a dark-mode visitor never sees a white flash. In an app rendered only in the browser, such as a Vite app, it adds a small script to `index.html`'s `<head>` instead.
- **Where components go.** Components install under `src/ui/`, in one folder per tier (`base/` and `components/`), and helpers under `src/lib/utils/`, imported through your alias as `@/ui/...` and `@/lib/...`.

It records what it set up in `adire.json` at your app's root, which every other command reads. If it can't make a change safely, because a file isn't shaped the way a starter makes it, it lists that step at the end for you to do.

Running `init` again is safe: it changes only what's missing. A project on Tailwind CSS v3 needs to move to v4 first.

### In a monorepo

Run `npx adire init` in the app. When the workspace has a shared UI package, such as `packages/ui`, Adire's components, helpers and stylesheets go there, and `adire.json` sits in that package. Apps import from it by the package's name, for example `@workspace/ui/base/button`, and `init` adds the `exports` the package needs for that. After that, `npx adire add` works from the app, the package or the workspace root.

## Add components

```bash
npx adire add button
```

Each component brings only what it imports — `button` brings `cn`, `scales`, `link` and `spinner` and nothing else — and its npm dependencies are installed once, with your package manager. Name several at once with `npx adire add button data-table`.

Files you've changed are never overwritten: `add` keeps your copy and lists it. `npx adire add button --overwrite` replaces it with Adire's.

## Set your router

Every component that links somewhere inside your app — Button, IconButton, Card, Breadcrumbs, TabsNav, Pagination, Stepper — renders through Adire's `Link`. By default that's a plain `<a>`, which reloads the whole page on every click. Give it your router's link once, with `LinkProvider` near the root of your app, and every one of them navigates client-side.

`LinkProvider` renders your router's link with an `href`, and routers differ in whether their link accepts one. For example, Next.js's `Link` takes `href`, so you pass it straight in:

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import { LinkProvider } from "@/ui/base/link";
import { ThemeScript } from "@/ui/base/theme-script"; // added by init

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

Set it here, not inside `link.tsx`: reinstalling a component that renders Link with `--overwrite` restores `link.tsx`, and a router set there would be lost. A single link can still use a different component with its `as` prop. Links to other sites use `ExternalLink`, which stays a plain anchor.

## Set your image component

`Image` and `Avatar` render a plain `<img>`. If your framework has an image component that resizes and lazy-loads (Next.js's `next/image` is one), give it to `ImageProvider` near the root of your app, the same way as the router:

```tsx
import { ImageProvider } from "@/ui/base/image";

<ImageProvider component={AppImage}>{children}</ImageProvider>;
```

It receives the props an `<img>` would: `src`, `alt`, `width`, `height`, `loading`, `className`, `onLoad` and `onError`. If yours needs more, such as fixed dimensions or a fill mode, give it a small wrapper that supplies them, as with a router that takes `to`. One image can use a different component with `as` on `Image`, or `imageAs` on `Avatar`.

## Add a dark-mode toggle

`init` already sets the mode before the first paint, from the visitor's stored choice or their system setting. The mode is one attribute, `data-mode`, on `<html>`. To let visitors switch it, add the toggle:

```bash
npx adire add theme-mode-toggle
```

Wrap your app in `ThemeModeProvider`, which keeps the mode current and gives the toggle something to call:

```tsx
// src/app/layout.tsx
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";

<body>
  <ThemeModeProvider>
    <LinkProvider component={NextLink}>{children}</LinkProvider>
  </ThemeModeProvider>
</body>;
```

Then render the toggle wherever it belongs — `variant="button"` for a navbar, the default segmented control for a settings page:

```tsx
import { ThemeModeToggle } from "@/ui/components/theme-mode-toggle";

<ThemeModeToggle variant="button" />;
```

Both `ThemeScript` and `ThemeModeProvider` take `defaultMode` (`"system"` unless you say otherwise) and `storageKey`. If you change either, give both the same value. `ThemeScript` also takes `nonce`, for a Content Security Policy that only runs inline scripts carrying one.

### Where the choice is kept

By default the visitor's choice is kept in the browser's `localStorage`, and every open tab follows it. That works on static pages and needs no server, so most apps need nothing more. `ThemeScript` reads it before the first paint, so the page never flashes the wrong mode.

Keep the choice yourself when your server has to know it, to render something that depends on the mode, or when it belongs with the reader's account. Read it on the server (from a cookie, or the account), pass it to `ThemeScript` as `mode`, and give `ThemeModeProvider` the same `mode` and an `onModeChange` that saves it. With `mode`, nothing is read from or written to `localStorage`:

```tsx
// In <head>, with the choice your server read
<ThemeScript mode={savedMode} />
```

```tsx
// A client component around your app
"use client";
import { useState, type ReactNode } from "react";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import type { ThemeMode } from "@/ui/base/theme-script";

export function ModeProvider({
  savedMode,
  children,
}: {
  savedMode: ThemeMode;
  children: ReactNode;
}) {
  const [mode, setMode] = useState(savedMode);
  return (
    <ThemeModeProvider
      mode={mode}
      onModeChange={(next) => {
        setMode(next);
        // Or save it to the reader's account.
        document.cookie = `adire-mode=${next}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </ThemeModeProvider>
  );
}
```

`ThemeScript` is still needed with a saved choice: a server can't tell whether a visitor's system is light or dark, so `"system"` is resolved in the browser.

## Next steps

- [Components](components.md) — what else is in the library, and the props every component shares.
- [Theming](theming.md) — switch themes, make your own, and change the look without editing Adire's files.
