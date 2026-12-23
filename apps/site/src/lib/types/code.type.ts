import type { CSSProperties } from "react";

export interface HighlightedToken {
  content: string;
  style: CSSProperties;
}

export type HighlightedLine = HighlightedToken[];

export type CodeLang = "tsx" | "bash" | "css";
