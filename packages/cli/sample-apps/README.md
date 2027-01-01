# Sample apps

Small apps for testing `npx adire-ui`, one for each kind of project Adire UI supports. They start without Adire UI, so each one shows whether the CLI can set it up from nothing.

| App                                          | What it is                                              |
| -------------------------------------------- | ------------------------------------------------------- |
| [`astro`](astro/README.md)                   | Astro, with no React or Tailwind CSS                    |
| [`monorepo`](monorepo/README.md)             | An npm workspace: a Next.js app and a shared UI package |
| [`nextjs`](nextjs/README.md)                 | Next.js with the App Router                             |
| [`react-router`](react-router/README.md)     | React Router, with `~/` as its import alias             |
| [`tanstack-start`](tanstack-start/README.md) | TanStack Start, with its import alias in `package.json` |
| [`vite`](vite/README.md)                     | Vite, drawn only in the browser, with no Tailwind CSS   |

## Test them

From the root of the repo, name the apps to test, or leave out the names to test them all:

```bash
pnpm test:samples vite astro
```

For each app, the command makes a copy outside the repo, sets up Adire UI, adds every component, switches the theme, and builds the app. It downloads npm packages, so you need to be online. It prints `passed` or what went wrong for each one.

To see one in your browser, follow "Run it yourself" in that app's README.

## Add a sample app

1. Make a folder here with the smallest app of that kind that builds. Leave Adire UI out of it, and give its `package.json` a `packageManager` and a `build` script.
2. Add it to `APPS` in [`../scripts/test-sample-apps.mjs`](../scripts/test-sample-apps.mjs).
3. Add it to the `samples` matrix in `.github/workflows/ci.yml`, in alphabetical order.
4. Write its README, and add it to the table on this page.
