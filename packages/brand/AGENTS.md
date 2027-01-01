# AGENTS.md: the brand

This package, `@adire-ui/brand`, holds Adire UI's logo and icon: the four authored SVGs in `svg/`, the rasters rendered from them in `rasters/`, and the `AdireUiLogo` component drawn from the same path data. The site and Storybook both use it. The rules are in the root [AGENTS.md](../../AGENTS.md), and the asset rules in the owner's `logos-and-icons` skill.

Run these from the repo root:

```bash
pnpm generate:brand                     # rasters/ and src/adire-ui-logo-paths.ts from svg/
pnpm --filter @adire-ui/brand typecheck    # tsc over src/
```

- The SVGs are the only files edited by hand. After a change, run `pnpm generate:brand` and commit `rasters/` and `src/adire-ui-logo-paths.ts` with it; the generator fails when the four files stop sharing one mark.
- A file's suffix names its artwork's color, not its background: `logo.svg` is dark artwork for light backgrounds, `logo-light.svg` light artwork for dark ones.
- The colors are literal values from the website's lilac theme, never theme tokens, so the logo looks the same in every theme: the tile takes its `--accent`, the rings its `--on-accent` and the name its `--heading`, from light mode in the dark artwork and from dark mode in the light artwork. When those change in `packages/registry/src/css/themes/lilac.css`, change the SVGs to match. Each SVG's comment records where its colors and mark come from, and a logo's the font, weight and licence too.
- The wordmark is Geist SemiBold outlined to paths (SIL Open Font License). To change the name or the type, outline it again outside the repo and replace the `wordmark` path in both logo files.
- The stories sit beside the component; the usage and rules pages are in `apps/storybook/.storybook/brand-*.stories.tsx`, under Storybook's Brand section. They run as tests but are left out of Storybook; `ADIRE_UI_BRAND=1 pnpm storybook` shows them.
