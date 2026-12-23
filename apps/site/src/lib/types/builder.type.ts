import type { PresetSliders, Style } from "@/lib/utils";

export interface BuilderSources {
  /** The built default theme, which every preset is composed onto. */
  baseTheme: string;
  styles: Record<Style, { css: string; sliders: PresetSliders }>;
}

/** The inputs Shuffle may not change. */
export type LockName =
  | "style"
  | "primary"
  | "secondary"
  | "base"
  | "headingFont"
  | "bodyFont"
  | keyof PresetSliders;
