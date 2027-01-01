import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { storyCode } from "./story-code.ts";

const UMAMI_URL = "https://analytics.timonwa.com";
const UMAMI_WEBSITE_ID = "85cfdc99-8c84-4040-8efd-a8c1175e40b0";

/* `storybook build` sets it; `storybook dev` doesn't. */
const isBuild = process.env.NODE_ENV === "production";
const isLive = process.env.VERCEL_ENV === "production";

/* Storybook has no setting for either: it draws a logo as wide as it can, and always shows
   the filter, which lists only tests and changed stories. */
const MANAGER_CSS =
  "<style>.sidebar-header img { width: auto; height: 1.75rem; }</style>";
const HIDE_FILTER_CSS =
  '<style>button[aria-label*="tag filter" i] { display: none; }</style>';

// Pageviews only, in the manager (the outer page) so each visit counts once and every
// story opened shows as its own ?path= page.
const ANALYTICS = `<script defer src="${UMAMI_URL}/script.js" data-website-id="${UMAMI_WEBSITE_ID}"></script>`;

const config: StorybookConfig = {
  managerHead: (head) =>
    [head, MANAGER_CSS, isBuild && HIDE_FILTER_CSS, isLive && ANALYTICS]
      .filter(Boolean)
      .join("\n"),
  framework: "@storybook/react-vite",
  // Stories are colocated beside each component; the sidebar comes from titles.
  // The pages in this folder document the library rather than a component: they lean on
  // Storybook-only scaffolding ([data-style] scoping), so they never ship.
  stories: [
    // The Firebase twins are a second, unlisted registry: their stories run as tests, and
    // show in Storybook only when asked for (ADIRE_UI_FIREBASE=1 pnpm storybook).
    process.env.VITEST || process.env.ADIRE_UI_FIREBASE
      ? "../../../packages/registry/src/**/*.stories.@(ts|tsx)"
      : "../../../packages/registry/src/**/!(*-firebase).stories.@(ts|tsx)",
    // Adire UI's own logo installs into no app, so its stories and pages run as tests, and
    // show only when asked for (ADIRE_UI_BRAND=1 pnpm storybook).
    ...(process.env.VITEST || process.env.ADIRE_UI_BRAND
      ? [
          "../../../packages/brand/src/**/*.stories.@(ts|tsx)",
          "./*.stories.@(ts|tsx)",
        ]
      : ["./!(brand-*).stories.@(ts|tsx)"]),
    // The canary fails on purpose; only scripts/test-passes.mjs loads it.
    ...(process.env.ADIRE_UI_CANARY ? ["../canary/*.stories.tsx"] : []),
  ],
  // Stories that only test behavior still run, but stay out of the sidebar until
  // the reader picks their tag in its filter.
  tags: { behavior: { defaultFilterSelection: "exclude" } },
  features: {
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
    // The panel lists a test's steps, and the built Storybook shows no tests.
    interactions: !isBuild,
  },
  // The logo and the tab's icon, for manager.ts and the browser.
  staticDirs: [
    { from: "../../../packages/brand/svg", to: "/brand" },
    { from: "../../../packages/brand/svg/icon.svg", to: "/favicon.svg" },
  ],
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "@storybook/addon-docs",
  ],
  viteFinal: (viteConfig) => {
    viteConfig.plugins = [
      ...(viteConfig.plugins ?? []),
      tailwindcss(),
      storyCode(),
    ];
    // The code panel prints component names, which minifying would shorten to a letter.
    viteConfig.build = {
      ...viteConfig.build,
      rolldownOptions: {
        ...viteConfig.build?.rolldownOptions,
        output: { keepNames: true },
      },
    };
    // Registry source imports consumer paths (@/ui/...); mirror
    // them locally so components, stories, and tests resolve unchanged.
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: {
        ...viteConfig.resolve?.alias,
        "@/lib/utils/cn": fileURLToPath(
          new URL("../../../packages/registry/src/lib/cn.ts", import.meta.url),
        ),
        "@/lib/utils/scales": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/scales.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/number": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/number.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/refs": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/refs.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/button-classes": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/button-classes.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/dom": fileURLToPath(
          new URL("../../../packages/registry/src/lib/dom.ts", import.meta.url),
        ),
        "@/lib/utils/state": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/state.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/focus": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/focus.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/dismiss": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/dismiss.ts",
            import.meta.url,
          ),
        ),
        "@/lib/utils/anchor": fileURLToPath(
          new URL(
            "../../../packages/registry/src/lib/anchor.ts",
            import.meta.url,
          ),
        ),
        "@/ui": fileURLToPath(
          new URL("../../../packages/registry/src", import.meta.url),
        ),
      },
    };
    return viteConfig;
  },
};

export default config;
