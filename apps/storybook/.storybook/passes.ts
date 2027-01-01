/* Every story runs once per pass: a mode, a direction, a style or a browser engine.
   `vitest.config.ts` reads the pass from ADIRE_UI_PASS, and `preview.tsx` from the
   __ADIRE_UI_PASS__ constant the config defines; Storybook itself always shows `light`. */

export type PassMode = "light" | "dark";
export type PassDir = "ltr" | "rtl";
export type PassStyle = "default" | "compact";
export type PassBrowser = "chromium" | "webkit" | "firefox";

export interface Pass {
  mode: PassMode;
  dir: PassDir;
  style: PassStyle;
  browser: PassBrowser;
  /* Playwright's media emulation for the page. */
  context: {
    colorScheme?: "light" | "dark";
    contrast?: "more" | "no-preference";
    forcedColors?: "active" | "none";
  };
  /* Axe rules that can't give a true answer in this pass. */
  skipRules: string[];
}

const BASE: Pass = {
  mode: "light",
  dir: "ltr",
  style: "default",
  browser: "chromium",
  context: {},
  skipRules: [],
};

export const PASSES = {
  light: BASE,
  dark: { ...BASE, mode: "dark", context: { colorScheme: "dark" } },
  contrast: { ...BASE, context: { contrast: "more" } },
  "contrast-dark": {
    ...BASE,
    mode: "dark",
    context: { colorScheme: "dark", contrast: "more" },
  },
  rtl: { ...BASE, dir: "rtl" },
  /* axe reads the author's colors, not the forced ones, so its contrast figures are
     wrong here (dequelabs/axe-core#3978); this pass is judged on its screenshots. */
  "forced-colors": {
    ...BASE,
    context: { forcedColors: "active" },
    skipRules: ["color-contrast"],
  },
  /* The smallest density Adire UI ships, where targets are smallest. */
  compact: { ...BASE, style: "compact" },
  webkit: { ...BASE, browser: "webkit" },
  firefox: { ...BASE, browser: "firefox" },
} satisfies Record<string, Pass>;

export type PassName = keyof typeof PASSES;

export const PASS_NAMES = Object.keys(PASSES) as PassName[];

export function isPassName(name: string): name is PassName {
  return name in PASSES;
}
