<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md: the website

This app, `@adire-ui/site`, is Adire UI's website and docs: Next.js, exported as static files. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md).

Run these from the repo root:

```bash
pnpm dev:site                                 # the site at localhost:3000
pnpm turbo run build --filter=@adire-ui/site  # what it depends on, then the export in out/
pnpm --filter @adire-ui/site preview          # build, then serve out/ at localhost:3001
pnpm --filter @adire-ui/site typecheck        # the docs examples, the routes, then tsc
pnpm --filter @adire-ui/site test             # Vitest
```

Search works only in `preview`, because the build writes its index.

## Adire UI's components

- The site runs on Adire UI's source in `packages/registry/src`, through the `paths` in `tsconfig.json`. Fix a component there, and never copy one into the site.
- `@/ui/base/*` and `@/ui/composites/*` are Adire UI's. The site's own versions of those tiers live only in `src/ui/base/docs/` and `src/ui/composites/docs/`.
- A new `@/lib/utils/<file>` from the registry needs an entry in both `tsconfig.json` and `vitest.config.ts`.
- Use Adire UI's components with their default settings before writing markup of your own. `bg-surface-raised` on outline buttons and fields that sit on the page is deliberate.
- The theme is Adire UI's lilac, imported as it ships. Never edit Adire UI's CSS or keep a second theme for the site.
- `@tailwindcss/turbopack` and `tailwindcss` stay on the same version in the catalog.

## Where code goes

- Route files in `src/app/` stay thin. A page's sections go in `src/components/<area>/`, and UI that several pages share goes in `src/ui/`.
- Each folder in `src/lib/` has a barrel. Import from the barrel outside the folder and by path inside it. `@/lib/server` exports only its data readers.
- Link to fixed pages through `ROUTES` in `src/lib/config/routes.ts`.

## Static export

- Nothing runs on a server after the build: no `revalidate`, no route handler that reads the request, and no image optimization. `refresh-site.yml` rebuilds the site daily and after each release.
- A dynamic route needs at least one page, so the blog's routes export a placeholder when there are no posts.
- Share images are written by `src/app/og/[...image]/route.tsx`. Don't add `opengraph-image.tsx` files, because the export saves them without the `.png` ending.

## Docs pages

- Each page is one MDX file in `content/docs/`, and each folder's `meta.json` orders the sidebar. The `adire-ui-docs` skill covers the frontmatter, the components a page can use, and how to write one.
- A ` ```tsx preview ` block is a whole file that the build compiles and the page renders. It imports only what a reader's app would have; any other `@/` import fails the build.
- A block such as `<PropsTable item="button" />` takes the name `npx adire-ui add` uses, and a wrong name fails the build.
- Every page also ships as Markdown for AI tools. A new MDX block needs its Markdown in `docs-markdown.data.ts`, or that copy leaves it out.
- A block that renders headings of its own lists them in `BLOCK_HEADINGS` in `docs.data.ts`, so On this page shows them.

## Previews

- A demo renders in the page. It gets a frame, under `src/app/(preview)/`, only when it needs another theme or a viewport of its own.
- Every preview sits on `bg-surface-raised`, inside the frame and around it, so nothing flashes while a frame loads. Never hide a frame until it's ready.
- Only the live component goes in a frame. Controls and captions stay on the page and talk to it by `postMessage`.

## The theme builder

- It runs the CLI's own code, from `packages/cli/dist`, so build the CLI first. Never write a second preset reader or contrast check.

## Publishing

- Every page's metadata goes through `pageMetadata`, and its structured data through `JsonLd`, the site's one use of `dangerouslySetInnerHTML`. Mark up only what the page shows.
- `/showcase` is built but left out of the links and the sitemap until it lists more than Adire UI's own site.
- Vercel skips a build when a commit touches none of the paths in `ignoreCommand` in `vercel.json`. When the site starts reading another folder, add it there.
- A docs page's "last updated" date comes from git, so the Vercel project sets `VERCEL_DEEP_CLONE=true`. A shallow clone shows no date.
