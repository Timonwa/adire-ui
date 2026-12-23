import "server-only";
import { codeToTokens, createCssVariablesTheme } from "shiki";
import { CODE_THEME_OPTIONS } from "@/lib/config";
import type { CodeLang, HighlightedLine } from "@/lib/types";

/** Code as highlighted lines, at build time, in the theme the MDX code blocks use. */
export async function highlight(
  code: string,
  lang: CodeLang = "tsx",
): Promise<HighlightedLine[]> {
  const { tokens } = await codeToTokens(code, {
    lang,
    theme: createCssVariablesTheme(CODE_THEME_OPTIONS),
  });
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      style: { ...token.htmlStyle },
    })),
  );
}
