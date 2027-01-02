import "server-only";
import {
  parseScopes,
  resolveColor,
  type Scopes,
} from "adire-ui/dist/contrast.js";
import {
  THEME_VALUES,
  type ThemeValueGroupName,
} from "@/lib/constants/theme-values.constant";
import type { PaintedColor, ThemeValueGroup } from "@/lib/types";
import { readTheme } from "@/lib/server/data/registry.data";

/* The theme the site wears, imported in styles/globals.css. */
const SITE_THEME = "lilac";

const isGroup = (name: string): name is ThemeValueGroupName =>
  Object.hasOwn(THEME_VALUES, name);

/** A group of theme values by the name a page gives it; an unknown one fails the build. */
export function getThemeValueGroup(name: string): ThemeValueGroup {
  if (!isGroup(name))
    throw new Error(
      `<ThemeValues group="${name}" />: lib/constants/theme-values.constant.ts has no group with that name.`,
    );
  return THEME_VALUES[name];
}

export interface SiteTheme {
  /** What the theme file sets a variable to, as a reader would say it: "--radius × 0.5". */
  getValue: (name: string) => string;
  /** A color as it paints in one mode, over another or over the page. */
  getColor: (name: string, mode: "light" | "dark", on?: string) => PaintedColor;
}

function toCss(scopes: Scopes, name: string, mode: "light" | "dark"): string {
  const color = resolveColor(name, mode, scopes);
  if (!color)
    throw new Error(`The ${SITE_THEME} theme has no readable ${name} color.`);
  const [red, green, blue, alpha] = color;
  const channels = [red, green, blue].map(Math.round).join(" ");
  return alpha === 1
    ? `rgb(${channels})`
    : `rgb(${channels} / ${Math.round(alpha * 100)}%)`;
}

/** The values of the theme this site wears, read from its file. */
export function getSiteTheme(): SiteTheme {
  const scopes = parseScopes(readTheme(SITE_THEME));
  return {
    getValue(name) {
      const value = scopes.light[name];
      if (value === undefined)
        throw new Error(`The ${SITE_THEME} theme doesn't declare ${name}.`);
      return value
        .replace(/^calc\((.*)\)$/, "$1")
        .replace(/var\((--[\w-]+)\)/g, "$1")
        .replaceAll(" * ", " × ");
    },
    getColor: (name, mode, on = "--bg") => ({
      color: toCss(scopes, name, mode),
      on: toCss(scopes, on, mode),
    }),
  };
}
