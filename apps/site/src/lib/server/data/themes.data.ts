import "server-only";
import { basename } from "node:path";
import { STYLE_NOTES } from "@/lib/constants";
import type { ThemeColor, ThemeFonts, ThemeSummary } from "@/lib/types";
import { readTheme } from "@/lib/server/data/registry.data";
import registry from "../../../../../../packages/registry/registry.json";

/* Where a theme item's one file sits in the registry. */
const REGISTRY_FOLDER = "src/css/themes/";
const DEFAULT_THEME = "default";

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/* "a rounded face" becomes "Rounded", "the system face" "System font", "Helvetica Neue" stays. */
function toFaceName(phrase: string): string {
  const face = phrase
    .trim()
    .replace(/^(?:a|an|the)\s+/i, "")
    .replace(/\s+(?:face|one)$/i, "");
  return face.toLowerCase() === "system" ? "System font" : capitalize(face);
}

/** The header's "with …" phrase: "X throughout", or "X for headings and Y for body text". */
function parseFonts(header: string): ThemeFonts | null {
  const phrase = header.match(/\), with (.+?)\. Its theme builder/)?.[1];
  if (!phrase) return null;
  const throughout = phrase.match(/^(.+) throughout$/)?.[1];
  if (throughout) {
    const face = toFaceName(throughout);
    return { headings: face, body: face };
  }
  const [, headings, body] =
    phrase.match(/^(.+) for headings and (.+) for body text$/) ?? [];
  return headings && body
    ? { headings: toFaceName(headings), body: toFaceName(body) }
    : null;
}

/** Reads the header every theme file opens with: "Theme: <name> — the <Style> style in #hex (name), …, with <fonts>. Its theme builder preset is <code>. Suits …." */
function parseHeader(name: string, source: string): ThemeSummary {
  const header = (source.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? "").replace(
    /\s+/g,
    " ",
  );
  const colors: ThemeColor[] = [
    ...header.matchAll(/(#[0-9a-f]{3,8})\s*\(([^)]+)\)/gi),
  ].map(([, hex = "", colorName = ""]) => ({
    hex: hex.toLowerCase(),
    name: colorName.trim(),
  }));
  const styleWord = header.match(/\bthe (\w+) style\b/i)?.[1];
  const style = styleWord ? capitalize(styleWord.toLowerCase()) : null;
  return {
    name,
    title: capitalize(name),
    style,
    styleNote: (style && STYLE_NOTES[style]) ?? null,
    colors: colors.slice(0, 3),
    fonts: parseFonts(header),
    suits: header.match(/\bSuits ([^.]+\.)/)?.[1] ?? null,
    preset: header.match(/preset is ([\w-]+)/)?.[1] ?? null,
    isDefault: name === DEFAULT_THEME,
  };
}

/** Every theme Adire UI ships, the default first, then in the registry's order: a new theme item shows with no change here. */
export function listThemes(): ThemeSummary[] {
  const names = registry.items.flatMap((item) => {
    const [file, ...rest] = item.files;
    return file &&
      rest.length === 0 &&
      file.path.startsWith(REGISTRY_FOLDER) &&
      file.path.endsWith(".css")
      ? [basename(file.path, ".css")]
      : [];
  });
  return names
    .map((name) => parseHeader(name, readTheme(name)))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}
