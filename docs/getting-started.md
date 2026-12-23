# Getting started

This guide takes a React app from no Adire at all to a themed button that navigates with your router, with a switch for light, dark and system mode.

The examples use a Next.js app with a `src/` folder, and each step that depends on your framework also shows another setup, such as React Router or a Vite app.

## Before you start

You need:

- A React app on React 19.2 or later, with TypeScript.
- Node.js 22 or later.
- npm, pnpm, Yarn or Bun. The CLI uses whichever your project already uses.

Tailwind CSS v4 and an `@/` import alias are optional: in a Next.js, Vite, React Router, TanStack Start or Astro app, `adire init` adds whichever is missing. An app on Tailwind CSS v3 has to move to v4 first.

There's nothing to install before you start. `npx` downloads and runs the CLI, and Adire has no runtime package: the components are files in your app.

## Set up Adire

Run `init` in your app's folder:

```bash
npx adire init
```

It installs the default theme: the Soft style in cyan, yellow and slate. To start on another theme Adire ships, pass its name, such as `npx adire init --theme ember`; [Use a theme Adire ships](theming.md#use-a-theme-adire-ships) lists them. It lists every file it will create or change, and asks once before writing anything.

When it finishes, your project has these changes:

- **One new line in your stylesheet.** `init` finds the stylesheet that imports Tailwind and adds Adire's import right after it. Nothing else in the file changes.
- **An `adire/` folder beside your stylesheet**, holding Adire's stylesheets and your theme, `adire/themes/default.css`.
- **The mode script**, which sets light or dark mode before the page paints, so a reader who prefers dark never sees a white flash. In an app rendered on the server, `init` renders `ThemeScript` first in your root layout's `<head>`. In an app rendered only in the browser, such as a Vite app, it adds `public/adire-mode.js` and loads it from `index.html`'s `<head>`.
- **`adire.json` at your app's root**, recording your theme, where files go, how they're imported and what's installed. Every other command reads it.

In a Next.js app, your stylesheet now starts like this:

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "./adire/index.css";
```

Put your own CSS after Adire's import, so yours wins.

Sometimes a file isn't shaped the way your framework's starter makes it, and `init` can't change it safely. It then lists the change under "Left for you to do" at the end. Make those changes before you continue. Running `init` again is safe: it changes only what's missing.

To apply the changes without being asked, pass `--yes`:

```bash
npx adire init --yes
```

To start with a theme of your own instead of the default theme, pass a preset code from Adire's theme builder. [Start from the theme builder](theming.md#start-from-the-theme-builder) covers the options:

```bash
npx adire init --preset <code>
```

### Set up Adire in a monorepo

Run `npx adire init` inside the app, not at the workspace root. When the workspace has a shared UI package, such as `packages/ui`, Adire puts its components, helpers and stylesheets there, and `adire.json` goes in that package. `init` also adds the `exports` the package needs, so your apps import components by the package's name, such as `@acme/ui/base/button`.

The light and dark setup goes into the app you ran `init` in. To set it up in another app, run `npx adire init` there too. After that, `npx adire add` works from any app, the package or the workspace root.

## Add your first component

Install the button:

```bash
npx adire add button
```

The CLI copies `button.tsx` into `src/ui/base/`, along with the files it imports: the `cn` and `scales` helpers, `link` and `spinner`. It installs their npm packages once, with your package manager, and records each item in `adire.json`.

Render a button on any page, importing it through your alias:

```tsx
// src/app/page.tsx
import { Button } from "@/ui/base/button";

export default function Home() {
  return (
    <main className="p-8">
      <Button href="/cloths">Browse the cloths</Button>
    </main>
  );
}
```

Start your app. The button takes its color, corners and spacing from your theme. Because it has an `href`, it renders as a link.

## Connect your router

Every Adire component that links inside your app renders through Adire's `Link`, such as `Button` with an `href`, `Card` and `Pagination`. By default `Link` is a plain `<a>`, which reloads the whole page on every click. Give it your router's link once, with `LinkProvider` near the root of your app, and every one of them navigates without a reload.

`LinkProvider` gives your router's link an `href`. Next.js's `Link` takes `href`, so you pass it in as it is:

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { ThemeScript } from "@/ui/base/theme-script";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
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

`init` already added `ThemeScript`, its import and `suppressHydrationWarning`; you add the `LinkProvider` lines.

A router whose link takes `to` instead of `href`, such as React Router's, needs a small wrapper that passes one as the other:

```tsx
// src/app-link.tsx
import type { AnchorHTMLAttributes } from "react";
import { Link } from "react-router";

export function AppLink({
  href = "",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <Link to={href} {...props} />;
}
```

Then wrap your app in `LinkProvider` with that wrapper, inside your router, so the links it renders can reach the router. In a Vite app with React Router:

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { LinkProvider } from "@/ui/base/link";
import App from "./App.tsx";
import { AppLink } from "./app-link";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <LinkProvider component={AppLink}>
        <App />
      </LinkProvider>
    </BrowserRouter>
  </StrictMode>,
);
```

Set the router here, at your app's root, and not inside `link.tsx`. Reinstalling with `--overwrite` puts Adire's `link.tsx` back, and a router set inside it would be lost.

A single link can still use another component: `Link` takes `as`, and `Button` takes `linkAs`. Links to other sites use `ExternalLink`, which stays a plain `<a>`.

## Add a light and dark switch

The mode script from `init` already sets the mode before the first paint, from the reader's saved choice or their system setting. To let readers change it, add the toggle:

```bash
npx adire add theme-toggle
```

This also installs `ThemeModeProvider`, which keeps the mode current and saves the reader's choice. Wrap everything in `<body>` in it:

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { ThemeScript } from "@/ui/base/theme-script";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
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

In an app without a root layout, such as a Vite app, put `ThemeModeProvider` around your app in `src/main.tsx`, the same way as `LinkProvider`.

Render the toggle where readers look for it. `variant="button"` is one icon button that cycles through light, dark and system, sized for a header; the default, `variant="segmented"`, shows all three choices at once, for a settings page:

```tsx
// src/app/page.tsx
import { Button } from "@/ui/base/button";
import { ThemeToggle } from "@/ui/components/theme-toggle";

export default function Home() {
  return (
    <main className="flex items-center gap-4 p-8">
      <Button href="/cloths">Browse the cloths</Button>
      <ThemeToggle variant="button" />
    </main>
  );
}
```

Select the toggle. The page switches between light, dark and your system's mode, and keeps your choice after a reload.

The choice is saved in the browser's `localStorage`, and every open tab follows it. To keep it on your server or on the reader's account instead, see [Keep the reader's choice](theme-modes.md#keep-the-readers-choice).

## Next steps

- [Components](components.md): what else is in the library, and the props every component shares.
- [Theming](theming.md): the styles, making a theme of your own, and changing colors and fonts.
- [Theme modes](theme-modes.md): the mode settings, building your own toggle, keeping the reader's choice, and high contrast.
- [Install and update components](components.md#install-and-update-components): what `add` does with files you've changed.
