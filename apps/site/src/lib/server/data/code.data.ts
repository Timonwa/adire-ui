import "server-only";
import { highlight } from "@/lib/server/utils/highlight.utils";
import type { CodeLang } from "@/lib/types";

/** Code as highlighted lines, in the theme every code block on the site uses. */
export function getHighlightedCode(code: string, lang: CodeLang = "tsx") {
  return highlight(code, lang);
}
