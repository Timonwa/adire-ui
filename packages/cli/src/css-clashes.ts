import { stripComments } from "./contrast.js";

/* CSS outside a layer beats everything inside one, and Adire UI's base styles and Tailwind CSS's
   classes are in layers. A rule after Adire UI's import also beats its theme. */

interface Rule {
  selectors: string[];
  /** In `@layer base`, where only a rule for the same element as Adire UI's own beats it. */
  isBase: boolean;
  declarations: { property: string; value: string }[];
}

/* These hold no rules of the page's own, or hold them in a layer. */
const SKIPPED_AT_RULES =
  /^@(layer|theme|utility|custom-variant|plugin|config|source|keyframes|font-face|property|counter-style|page)\b/;

/** The style rules that can beat Adire UI's, each with what it declares, media queries inside or around it included. */
function readRules(css: string): Rule[] {
  const rules: Rule[] = [];
  const stack: { skip: boolean; isBase: boolean; rule: Rule | null }[] = [];
  let text = "";
  let quote: string | null = null;
  let parens = 0;
  const top = () => stack.at(-1);
  const declare = () => {
    const [, property, value] =
      /^\s*(@apply|[\w-]+)\s*:?\s*([\s\S]*?)\s*$/.exec(text) ?? [];
    const rule = top()?.rule;
    if (rule && property && value) rule.declarations.push({ property, value });
    text = "";
  };
  const source = stripComments(css);
  for (let index = 0; index < source.length; index++) {
    const char = source[index] ?? "";
    /* A semicolon or brace in a string or url() ends nothing. */
    if (quote || char === '"' || char === "'") {
      if (!quote) quote = char;
      else if (char === quote && source[index - 1] !== "\\") quote = null;
      text += char;
    } else if (char === "(" || char === ")") {
      parens += char === "(" ? 1 : -1;
      text += char;
    } else if (parens > 0) {
      text += char;
    } else if (char === "{") {
      const opener = text.trim();
      const parent = top();
      const isBase = parent?.isBase ?? false;
      if (!parent && /^@layer\s+base$/.test(opener)) {
        stack.push({ skip: false, isBase: true, rule: null });
      } else if (!parent && /^@theme\b/.test(opener)) {
        /* Tailwind CSS keeps the last value of each name, whichever @theme block sets it. */
        const rule = { selectors: ["@theme"], isBase, declarations: [] };
        rules.push(rule);
        stack.push({ skip: false, isBase, rule });
      } else if (parent?.skip || SKIPPED_AT_RULES.test(opener)) {
        stack.push({ skip: true, isBase, rule: null });
      } else if (opener.startsWith("@")) {
        stack.push({ skip: false, isBase, rule: parent?.rule ?? null });
      } else if (parent?.rule) {
        /* A nested selector styles something else, so it isn't the outer rule's. */
        stack.push({ skip: true, isBase, rule: null });
      } else {
        const rule = {
          selectors: opener.split(",").map((selector) => selector.trim()),
          isBase,
          declarations: [],
        };
        rules.push(rule);
        stack.push({ skip: false, isBase, rule });
      }
      text = "";
    } else if (char === "}") {
      declare();
      stack.pop();
    } else if (char === ";") {
      declare();
    } else {
      text += char;
    }
  }
  return rules;
}

const ROOT = /^(:root|html|\.dark|\.light|\[data-[\w-]+(=[^\]]+)?\])+$/;
const PAGE = /^(:root|html|body)$/;
const ELEMENT = /^[a-z][a-z0-9]*(:{1,2}[a-z-]+)*$/;

/* The names Adire UI's theme sets in its own @theme, which the app's beats; it sets the rest on :root,
   which beats @theme. Fonts are left out, because @theme is where an app sets its own. */
const THEME_UTILITY = /^--(color|radius|text|shadow)-/;

const PAGE_PROPERTIES = new Map([
  ["background", "background"],
  ["background-color", "background"],
  ["color", "color"],
  ["font", "font"],
  ["font-family", "font"],
  ["color-scheme", "color-scheme"],
]);

/* What an @apply sets on the page, from its classes: `bg-white dark:bg-gray-950` is a background. */
function readApplied(classes: string): string[] {
  return classes.split(/\s+/).flatMap((name) => {
    const utility = name.replace(/^.*:/, "");
    if (/^bg-/.test(utility)) return ["background"];
    if (/^font-(sans|serif|mono)$/.test(utility)) return ["font"];
    if (/^text-(\w+-\d+|white|black|foreground)/.test(utility))
      return ["color"];
    return [];
  });
}

/** Joins names as a sentence does, naming up to four and counting the rest. */
export function listNames(names: string[]): string {
  const shown = names.length > 4 ? names.slice(0, 3) : names;
  const rest = names.length - shown.length;
  const all = rest > 0 ? [...shown, `${rest} more`] : shown;
  return all.length < 2
    ? (all[0] ?? "")
    : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}

/**
 * One step for each kind of CSS in the app's stylesheet that beats Adire UI's: the theme's variables
 * set again, the page's own colors and font, plain element rules, and a second dark variant.
 */
export function findCssClashes(
  css: string,
  file: string,
  themeVariables: Set<string>,
): string[] {
  const variables = new Set<string>();
  const page = new Set<string>();
  const elements = new Set<string>();
  for (const { selectors, isBase, declarations } of readRules(css)) {
    const isTheme = selectors.includes("@theme");
    if (
      isTheme ||
      (!isBase && selectors.some((selector) => ROOT.test(selector)))
    )
      for (const { property } of declarations)
        if (
          themeVariables.has(property) &&
          (!isTheme || THEME_UTILITY.test(property))
        )
          variables.add(property);
    if (selectors.some((selector) => PAGE.test(selector)))
      for (const { property, value } of declarations) {
        /* Read from a theme variable, it follows the theme. */
        const read = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
        if (read && themeVariables.has(read)) continue;
        const set =
          property === "@apply"
            ? readApplied(value)
            : [PAGE_PROPERTIES.get(property)];
        for (const name of set) if (name) page.add(name);
      }
    if (isBase) continue;
    for (const selector of selectors) {
      const isReset =
        selector === "*" &&
        declarations.some(({ property }) => /^(margin|padding)/.test(property));
      if (isReset || (ELEMENT.test(selector) && !PAGE.test(selector)))
        elements.add(selector);
    }
  }

  const steps: string[] = [];
  const pronoun = (names: Set<string>) =>
    names.size === 1 ? "it replaces" : "they replace";
  if (variables.size > 0)
    steps.push(
      `Remove ${listNames([...variables])} from ${file}; ${pronoun(variables)} your theme's.`,
    );
  if (page.size > 0)
    steps.push(
      `Remove the page's ${listNames([...page])} from ${file}; ${pronoun(page)} your theme's.`,
    );
  if (elements.size > 0)
    steps.push(
      `Move the ${listNames([...elements])} rule${elements.size === 1 ? "" : "s"} in ${file} into @layer base { }; outside a layer, ${elements.size === 1 ? "it overrides" : "they override"} Adire UI's classes.`,
    );
  if (/@custom-variant\s+dark\b/.test(stripComments(css)))
    steps.push(
      `Remove @custom-variant dark from ${file}; Adire UI has its own, which follows data-mode.`,
    );
  return steps;
}

/** Whether a page or layout sets dark mode with a script of its own. */
export function hasModeScript(source: string): boolean {
  return (
    /localStorage/.test(source) &&
    /documentElement/.test(source) &&
    /dark/.test(source)
  );
}
