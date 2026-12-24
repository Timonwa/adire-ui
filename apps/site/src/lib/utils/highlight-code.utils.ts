import type { CSSProperties } from "react";
import { CODE_THEME_OPTIONS } from "@/lib/config/code-theme";
import type { CodeLang, HighlightedLine } from "@/lib/types";

interface ShikiToken {
  content: string;
  color?: string;
  fontStyle?: number;
}

/* Shiki's FontStyle flags: 1 italic, 2 bold, 4 underline. */
function tokenStyle({ color, fontStyle = 0 }: ShikiToken): CSSProperties {
  return {
    color,
    fontStyle: fontStyle & 1 ? "italic" : undefined,
    fontWeight: fontStyle & 2 ? "bold" : undefined,
    textDecoration: fontStyle & 4 ? "underline" : undefined,
  };
}

/**
 * Code as lines the code panels draw, in the theme the MDX code blocks use. One function for the
 * server and the browser; Shiki loads on first use, so a page that shows no code never fetches it.
 */
export async function highlightCode(
  code: string,
  lang: CodeLang = "tsx",
): Promise<HighlightedLine[]> {
  const { codeToTokens, createCssVariablesTheme } = await import("shiki");
  const { tokens } = await codeToTokens(code, {
    lang,
    theme: createCssVariablesTheme(CODE_THEME_OPTIONS),
  });
  return tokens.map((line) =>
    line.map((token) => ({ content: token.content, style: tokenStyle(token) })),
  );
}
