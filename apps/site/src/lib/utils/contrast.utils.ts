import { measureThemeContrast, type Scope } from "adire-ui/dist/contrast.js";

export interface ContrastFailure {
  foreground: string;
  background: string;
  mode: "light" | "dark" | "light, high contrast" | "dark, high contrast";
  ratio: number;
  minimum: number;
}

const MODES: Record<Scope, ContrastFailure["mode"]> = {
  light: "light",
  dark: "dark",
  "high-contrast-light": "light, high contrast",
  "high-contrast-dark": "dark, high contrast",
};

/** The pairs in a theme that fall below WCAG AA, in each mode it declares, measured by the CLI's own check. */
export function checkThemeContrast(css: string): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  for (const result of measureThemeContrast(css)) {
    const mode = MODES[result.scope];
    /* A color that doesn't resolve, or a see-through --bg, can't be measured, so it's listed at 0:1 rather than hidden. */
    if (result.kind === "opaque-bg") {
      failures.push({
        foreground: "--bg",
        background: "--bg",
        mode,
        ratio: 0,
        minimum: 4.5,
      });
    } else if (result.kind === "unresolved") {
      failures.push({
        foreground: result.fg,
        background: result.bg,
        mode,
        ratio: 0,
        minimum: result.minimum,
      });
    } else if (result.ratio < result.minimum) {
      failures.push({
        foreground: result.fg,
        background: result.bg,
        mode,
        ratio: result.ratio,
        minimum: result.minimum,
      });
    }
  }
  return failures;
}
