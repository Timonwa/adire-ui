# AGENTS.md: Storybook

This app, `@adire-ui/storybook`, renders every story in `packages/registry/src` and `packages/brand/src`, and the pages in `.storybook/`: Introduction first, then Foundations. Vercel deploys it to [storybook.adire-ui.com](https://storybook.adire-ui.com/). The rules are in the root [AGENTS.md](../../AGENTS.md), and the steps for stories and tests are in the `adire-ui-stories` skill.

Run these from the repo root:

```bash
pnpm storybook                           # every story at localhost:6006
pnpm build-storybook                     # static build into storybook-static/
pnpm --filter @adire-ui/storybook test      # every project, then the stories in every other pass
pnpm test:passes rtl                     # the stories in the passes named, or all but light
pnpm test:coverage                       # every project once, with coverage thresholds
pnpm --filter @adire-ui/storybook gallery   # screenshots of every story in the passes a person checks
pnpm --filter @adire-ui/storybook screen-reader voiceover   # real VoiceOver through every story
```

- `vitest.config.ts` here runs the browser tests for the registry: each story with its `play` and Axe (`storybook`), what the virtual screen reader says (`screen-reader`, `tests/screen-reader/`), and the `*.test.ts` files in `packages/registry/src` (`unit`). `tests/` also holds the Node.js checks (`storybook-styles`).
- `ADIRE_UI_PASS` picks the pass the `storybook` project runs in, from `.storybook/passes.ts`; `scripts/test-passes.mjs` runs the canary story, then each pass; with `ADIRE_UI_SKIP_PASSES=1` it runs the canary alone, which is how CI's `verify` job runs it while the `passes` job runs each pass in parallel. `tests/ci-passes.test.ts` checks that the `passes` matrix in `.github/workflows/ci.yml` lists every pass in `passes.ts`. One project read from the environment, not one per pass, because Storybook's Run tests button fails on two Storybook projects.
- The toolbar's Mode and Direction switches set `data-mode` and `dir` on `<html>`, as an app does. `data-style` has no switch, since a style belongs to a theme; a pass sets all three, and `&globals=style:compact` in a story's address shows it in Compact.
- `.storybook/manager.ts` sets what's around the stories: the logo, the panel, and what the built Storybook leaves out because visitors come to choose a component. That's the behavior stories, the Interactions panel (`features` in `main.ts`) and the measure, outline and vision tools. `pnpm storybook` keeps them all.
- The Firebase twins' stories run as tests but are left out of Storybook. Set `ADIRE_UI_FIREBASE=1` for `pnpm storybook` or `pnpm build-storybook` to see them, and before a gallery of them.
- The Brand section, Adire UI's logo and how to use it, runs as tests but is left out of Storybook too, since nothing in it installs into an app. Set `ADIRE_UI_BRAND=1` to see it.
- `.storybook/story-code.ts` gives each story the code an app would write, from `packages/registry/r/docs/`, and the docs page's Show code panel prints it until a control changes. Run `pnpm build` after changing a story to see its new code there.
- `scripts/gallery.mjs` and `scripts/screen-reader.mjs` read `storybook-static/`, so run `pnpm build-storybook` first. The screen-reader script needs `npx @guidepup/setup` once per machine; the Screen readers workflow runs it with NVDA on Windows.
- `scripts/build-storybook-themes.mjs` writes `.storybook/preview-themes.css` (gitignored) from `packages/registry/styles` before Storybook or its tests start.
- The registry aliases (`@/ui`, `@/lib/utils/…`) are mapped in `.storybook/main.ts` and `vitest.config.ts`, as in `packages/typescript-config/registry.json`; a new `@/lib/utils/<file>` needs an entry in all three.
