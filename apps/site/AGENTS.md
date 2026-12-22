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
pnpm --filter @adire/site build            # the static export in out/
pnpm --filter @adire/site lint             # ESLint, with the config create-next-app set up
pnpm --filter @adire/site typecheck        # next typegen, then tsc
pnpm --filter @adire/site test             # Vitest
pnpm --filter @adire/site check:theme      # adire check theme on site-theme.css
pnpm --filter @adire/site check:contrast   # adire check contrast on site-theme.css
```

- The site is built with Adire, from `packages/registry/src`, the way Storybook is. Import components through `@/ui/…`; never run `npx adire` here, copy a component file in, or use another component library. A component the site needs that Adire lacks is a gap in Adire for the owner to decide on.
- `@/` belongs to the registry's imports (`packages/typescript-config/react.json`), so the site's own files import each other by relative path.
- `src/app/globals.css` imports Tailwind, then Adire's `index.css`, then `site-theme.css`, and scans the registry with `@source`; `src/app/globals.test.ts` fails if that order changes. Never edit Adire's `index.css` or its partials for the site.
- `src/app/site-theme.css` is the site's own theme, lilac's colors on the Soft style, edited here like any app's theme. `scripts/check-theme.mjs` runs `adire check` on it beside the registry's `theme-variables.json`.
- Fonts load through `next/font` into `--font-family` and `--font-family-mono`. `ThemeScript` sets the mode before paint, and `src/app/providers.tsx` holds `ThemeModeProvider` and `LinkProvider` with `next/link`.
- Static export can't run Cache Components, partial prefetching, route handlers that read the request, or Next's image optimization, so `next.config.ts` leaves them off and sets `images.unoptimized`.
- `@tailwindcss/turbopack` pins the Tailwind it was released with, so its catalog version matches `tailwindcss`'s.
