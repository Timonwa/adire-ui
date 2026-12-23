export interface ContrastFailure {
  foreground: string;
  background: string;
  mode: "light" | "dark" | "light, high contrast" | "dark, high contrast";
  ratio: number;
  minimum: number;
}

/**
 * The pairs in a theme that fall below WCAG AA, in all four modes, or null when the check
 * can't run here.
 * TODO: import the CLI's contrast check (packages/cli/src/check.ts) once the accessibility
 * branch exports a version that takes the theme's text instead of reading a file. Until then
 * this returns null and the builder shows no status; never write a second contrast check.
 */
export function checkThemeContrast(_css: string): ContrastFailure[] | null {
  return null;
}
