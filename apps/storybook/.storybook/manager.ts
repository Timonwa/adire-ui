import { addons } from "storybook/manager-api";
import { create, getPreferredColorScheme } from "storybook/theming";

/* The built Storybook is for people choosing components; `pnpm storybook` is for building
   them, so only that one keeps the tests and the tools for inspecting a component. */
const isBuilt =
  (globalThis as { CONFIG_TYPE?: string }).CONFIG_TYPE === "PRODUCTION";

const scheme = getPreferredColorScheme();

/* Pages about the library, with no props to control and no code to copy. */
const PAGES = /^(introduction|foundations-|brand-(usage|rules))/;

addons.setConfig({
  theme: create({
    base: scheme,
    brandTitle: "Adire UI",
    brandImage: scheme === "dark" ? "brand/logo-light.svg" : "brand/logo.svg",
    brandUrl: "https://www.adire-ui.com",
    brandTarget: "_self",
  }),
  layoutCustomisations: {
    showPanel: (state, shown) =>
      PAGES.test(state.storyId ?? "") ? false : shown,
  },
  ...(isBuilt && {
    sidebar: {
      filters: { tests: (item) => !item.tags?.includes("behavior") },
    },
    toolbar: {
      "storybook/measure-addon/tool": { hidden: true },
      "storybook/outline": { hidden: true },
      /* The vision filter. */
      "storybook/a11y/panel": { hidden: true },
    },
  }),
});
