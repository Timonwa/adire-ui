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

This app, `@adire/site`, is Adire's website: Next.js with `output: "export"`, so `next build` writes static files to `out/`. The rules are in the root [AGENTS.md](../../AGENTS.md), and the site's plan is in `_private/WEBSITE-PLAN.md`.

Run these from the repo root:

```bash
pnpm dev:site                              # the site at localhost:3000
pnpm --filter @adire/site build            # the static export in out/, then the Pagefind index
pnpm --filter @adire/site preview          # build, then serve out/ at localhost:3001 (search works here)
pnpm --filter @adire/site lint             # ESLint, with the config create-next-app set up
pnpm --filter @adire/site typecheck        # next typegen, then tsc
pnpm --filter @adire/site test             # Vitest
pnpm --filter @adire/site check:theme      # adire check theme, from adire.json
pnpm --filter @adire/site check:contrast   # adire check contrast, from adire.json
```

- **Adire is installed here by its own CLI**, the way any app installs it, so the site tests the library and the CLI. `adire.json` records the install; components and their stories are in `src/ui/base/` and `src/ui/components/`, helpers in `src/lib/utils/`, and Adire's CSS and the themes in `src/styles/adire/`. Install against the local registry: run `pnpm serve:registry`, then `node ../../packages/cli/dist/index.js add <item>` from this folder.
- **A change to a component goes into Adire first** (`packages/registry`, with the `adire-*` skills), then into the site with `adire add <item> --overwrite`. The site's copies in `src/ui/` are the site's own UI (navbar, sidebar, docs shell, buttons); `adire list` shows any copy that differs, and each one carries a `Site edit` comment naming its open issue.
- **Everything that demonstrates Adire renders its latest release.** `scripts/fetch-release.mjs` (run before dev, build and typecheck) resolves the `release` branch to a commit and installs every item with the CLI's own code into `src/generated/release/` (gitignored), imported as `@adire/release/…`, with `release.json` and `manifest.json`; before the first release it falls back to the workspace's `packages/registry/r` as "unreleased", and after it any failure fails the build. `ADIRE_DEMO_REGISTRY` (a URL or folder) overrides the source. `src/lib/server/data/release.data.ts` is its one reader.
- **Demos render only in frames under `app/(preview)/`**, which never load `globals.css`, since two copies of Adire's CSS can't share a page. Its two groups set the theme in CSS, so the first paint has it: `(site-theme)` (stories and the landing page's demos) loads `src/styles/demo-site.css`, the release's CSS with the site's own `themes/site.css`, and `(default-theme)` (the theme builder's frame and the Themes page's) loads `src/styles/demo.css`, the release's CSS in its default theme. The Themes page (`<ThemeList />`) lists every theme item in the release from `themes.data.ts`, reading each file's header for its style, colors, fonts, what it suits and preset, and each frame puts its theme in the server HTML as a `<style>`, so a newly shipped theme needs no site change. One switch above the list sets every preview's mode; the switch stays pinned while the list scrolls, and the frames stay out of the Tab order, each with a link to open it on its own tab, where a switch of its own (`FullPreviewModeSwitch`, shown only outside an iframe) sets the mode. A docs block that renders its own headings lists them in `BLOCK_HEADINGS` (`docs.data.ts`), so On this page shows them. The root layout's `ThemeScript` gives every frame the reader's saved mode (`adire-mode`) before paint; the page sends later changes, args, seeds and a theme by `postMessage`, and a frame reports state back with `useReportToPage`. Never hide a frame until it's ready. Story previews, Indigo House and the landing demos live in `src/components/demo/` and import only `@adire/release/…`; ESLint keeps `@/ui/base` and `@/ui/components` out of demo code and `@adire/release` out of the site's own. A documented component the release lacks shows "Not released yet" instead of a demo.
- **Every preview sits on one stage, white with dots**: `PreviewStage` (`src/ui/blocks/`) on the page, used by the Playground, MDX `<Preview>` and every landing preview, and `Stage` (`src/components/demo/`) inside the frame, which paints it; the iframe wears the same background, so nothing else shows before its page paints. Only the live component goes in the frame; controls, captions and side panels stay on the page, and an overlay or toast stays inside its frame.
- **The site's own code follows the owner's engineering skills**: thin route files, page sections in `src/components/<area>/`, the site's blocks and layouts in `src/ui/`, and kind-first `src/lib/`.
- `src/styles/globals.css` imports Tailwind, then `./adire/index.css` (the line `adire init` added), then the site's own rules; the `(site)` layout loads it with `SiteProviders`, once for every page, and `not-found` loads its own, not the root layout. Inside `(site)`, `(pages)/layout.tsx` frames the landing page, docs and changelog with `SiteLayout`, and `builder/layout.tsx` with `SiteLayout fill`: full screen under the navbar, no footer. Never edit Adire's CSS for the site.
- The site's theme is `src/styles/adire/themes/site.css`, lilac's colors on the Soft style, active through `adire theme site`.
- Stories render on the site without Storybook: `next.config.ts` aliases `storybook/test` to `src/lib/utils/story/storybook-test.utils.ts`, and `scripts/build-story-code.mjs` writes each story's code from the release at build time, for every component.
- Fonts load through `next/font` into `--font-family` and `--font-family-mono`. `ThemeScript` sets the mode before paint; `ThemeModeProvider`, `LinkProvider` with `next/link`, and search sit in `src/ui/providers/SiteProviders.tsx`. The accent serif in the landing page's headings loads as `--font-accent`, read by `font-serif`.
- Static export can't run Cache Components, partial prefetching, route handlers that read the request, or Next's image optimization, so `next.config.ts` leaves them off and sets `images.unoptimized`.
- `@tailwindcss/turbopack` pins the Tailwind it was released with, so its catalog version matches `tailwindcss`'s.
- **The docs are built like Fumadocs, with the site's own UI.** Every docs page, component pages included, is one MDX file under `content/docs/` with `title`, `description`, and optional `sidebarTitle` and `full` in its frontmatter, and no imports. Each folder is a sidebar group, ordered by its `meta.json` as in Fumadocs: `title` names the group, and `pages` lists files and folders by name, `"..."` for the rest, `"[Text](url)"` for a link and `"external:[Text](url)"` for one that leaves the site; the root `meta.json` orders the groups. A page missing from its folder's list still renders but isn't in the sidebar. The changelog is the one page outside the docs, in `content/pages/`. `src/lib/server/utils/mdx.utils.ts` compiles each file at build time (not the bundler), so code fences take `title="file"` and `{2,10}` highlights.
- **Examples are stories.** `<Preview story="Sizes" />` shows the page component's story; `of="base/button"` names another component's. `<Preview>` with children is an error, and `getMDXComponents` holds no Adire component.
- **One renderer, Fumadocs' names.** `app/(site)/(pages)/docs/[[...slug]]` renders every docs page through `DocsPageView`, inside the `DocsPage` shell (`src/ui/layouts/`), built from `DocsTitle`, `DocsDescription` and `DocsBody` (`src/ui/base/docs/`) and the `DocsPageActions` and `DocsPageFooter` blocks inside `DocsLayout`, the sidebar. The MDX map is `getMDXComponents` in `src/ui/mdx/mdx-components.ts`: each part (code, `Callout`, `Steps`, `Preview`, `Tabs`, `Cards`) is built once, and pages need no imports. A component page's data blocks (`Playground`, `Install`, `PropsTable`, `TypesAndExports`) come from `src/components/docs/docs-blocks.tsx`, bound to its component.
- **`src/ui/` keeps the design-system tiers** (`assets`, `base`, `components`, `blocks`, `layouts`, `providers`, `mdx`). Adire's installed files share `base/` and `components/` with the site's own, which sit in `base/docs/` and `components/docs/` behind their own barrels; the CLI only checks the files it installed, so the site's own never show in `adire list` or `adire diff`.
- **Each `src/lib/` kind has a barrel** (`@/lib/config`, `constants`, `data`, `hooks`, `types`, `utils`; the server's is `@/lib/server`, which exports reads only, never its utils), one export line per file; site code imports the barrel, files inside a kind import their siblings by path, and Adire's installed files keep the paths the CLI writes. Browser-only code (`lib/utils/story/load.utils.ts`, marked `client-only`) stays out of the barrels and is imported by path.
- **Fixed pages' addresses are in `src/lib/config/routes.ts`**, checked by `typedRoutes`; docs pages take theirs from their files.
- **The theme builder runs the CLI's own code** (`src/lib/utils/adire-cli.utils.ts`): the preset codec and `composeTheme` from `packages/cli/dist`, through the workspace `adire` dev dependency, typed from `packages/cli/src` in `src/types/adire-cli.d.ts`. Turbopack can't follow the source's `.js` imports, so build the CLI first (Turborepo's `^build` does). Its contrast warnings wait on a text-based check from the CLI; `src/lib/utils/contrast.utils.ts` holds the TODO. Never write a second contrast check.
- `SITE_URL` in `src/lib/config/site.ts` is the site's address for the sitemap, `robots.txt` and share links: a constant, not an env var, since it's public and never changes per environment.
