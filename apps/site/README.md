# Adire UI's website

The website at [www.adire-ui.com](https://www.adire-ui.com/): the home page, the docs, the theme builder, the blog, and the changelog. It's a Next.js app that builds to static files.

## Run it

You need Node.js 22 or later. From the root of the repo, install everything and build the CLI, which the theme builder uses:

```bash
corepack enable
pnpm install
pnpm --filter adire-ui build
```

Then start the website:

```bash
pnpm dev:site
```

Open `http://localhost:3000`. The page updates as you save.

Search doesn't work there, because its index is made when the site is built. To try it, build the site and open `http://localhost:3001`:

```bash
pnpm --filter @adire-ui/site preview
```

## Find your way around

| Folder            | What's in it                                                 |
| ----------------- | ------------------------------------------------------------ |
| `content/docs/`   | The docs, one MDX file per page                              |
| `content/blog/`   | The blog posts                                               |
| `src/app/`        | The routes                                                   |
| `src/components/` | The sections of each page, such as the home page and builder |
| `src/ui/`         | What several pages share, such as the navbar and docs layout |
| `src/lib/`        | Settings, data, and helpers                                  |

The buttons, menus, and other components on the site are Adire UI's own, read straight from [`packages/registry/`](../../packages/registry/README.md). To change one, change it there.

## Other commands

Run these from the root of the repo:

| Command                                  | What it does                                     |
| ---------------------------------------- | ------------------------------------------------ |
| `pnpm --filter @adire-ui/site test`      | Runs the site's tests                            |
| `pnpm --filter @adire-ui/site typecheck` | Checks the types, in the docs' live examples too |
| `pnpm --filter @adire-ui/site lint`      | Runs ESLint                                      |

## Contributing

Read [CONTRIBUTING.md](../../CONTRIBUTING.md) before you open a pull request. [Write a docs page](../../CONTRIBUTING.md#write-a-docs-page) covers the docs.
