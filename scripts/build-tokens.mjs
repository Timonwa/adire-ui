// Writes every theme out as design tokens in the DTCG format, one file per theme with a
// light and a dark set. Figma imports and exports this format natively and Style
// Dictionary reads it without a custom parser, so a designer and a build pipeline can
// consume the same values the CSS uses.
//
// The CSS stays the source of truth; this is a generated view of it. Two things happen
// on the way out: a var() becomes a DTCG alias, which keeps the relationship, and a
// calc() is worked out, because DTCG has no arithmetic and a tool cannot use one.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const THEMES = fileURLToPath(
  new URL("../registry/styles/themes", import.meta.url),
);
const OUT = fileURLToPath(new URL("../tokens", import.meta.url));

const COLOUR =
  /^--(color|bg|text$|accent|secondary|on-|heading$|muted|subtle|link|nav-item|disabled|overlay|glass-bg|glass-border|media-scrim|surface|field$|card-|neutral|success|warning|danger|info|primary|tint|border|shadow-hue)/;

function typeOf(name, value) {
  if (COLOUR.test(name)) return "color";
  /* The heading scale shares its prefix with the heading colour. */
  if (/^--heading-\d(-tracking)?$/.test(name)) return "dimension";
  if (/^--heading-weight$/.test(name)) return "fontWeight";
  if (/^--(heading-leading|prose-leading|type-tighten|type-ratio)$/.test(name))
    return "number";
  /* A responsive size is still a size, and clamp() is how the headings state one. */
  if (value.startsWith("clamp(")) return "dimension";
  if (/^--duration-/.test(name)) return "duration";
  if (/^--ease-/.test(name)) return "cubicBezier";
  if (
    /^--(elevation-|hover-shadow|cta-shadow|cta-hover-shadow|glass-shadow)/.test(
      name,
    )
  )
    return "shadow";
  if (/^--font-(sans|display|mono)$/.test(name)) return "fontFamily";
  if (/^--font-weight-/.test(name)) return "fontWeight";
  if (/^--gradient-/.test(name)) return "gradient";
  if (/[\d.](rem|px|em)$/.test(value)) return "dimension";
  if (/^-?[\d.]+$/.test(value)) return "number";
  return "string";
}

function declarations(block) {
  const code = block.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...code.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
    ([, name, value]) => [name, value.replace(/\s+/g, " ").trim()],
  );
}

/**
 * Works out the arithmetic, so what leaves here is a value rather than an expression.
 * Innermost first: max(1, calc(…)) has to reduce the calc before the max can be read.
 */
function evaluate(value) {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    /* A call with no parens inside it is the innermost one. */
    const call = out.match(/(calc|max|min)\(([^()]*)\)/);
    if (call) {
      const [whole, fn, inner] = call;
      const units = [...inner.matchAll(/\d(rem|px|em|ms|s|%)/g)].map(
        (m) => m[1],
      );
      const unit =
        units.length && units.every((one) => one === units[0]) ? units[0] : "";
      const numeric = unit ? inner.replaceAll(unit, "") : inner;
      /* Only ever our own generated arithmetic, and checked before evaluating. */
      if (!/^[\d\s.+\-*/,]+$/.test(numeric)) return out;
      const expression = fn === "calc" ? numeric : `Math.${fn}(${numeric})`;
      let result;
      try {
        result = Function(`"use strict";return (${expression})`)();
      } catch {
        return out;
      }
      if (typeof result !== "number" || !Number.isFinite(result)) return out;
      /* Trim the float noise a ratio chain leaves behind. */
      out = out.replace(whole, `${Number(result.toFixed(3))}${unit}`);
      continue;
    }
    /* A parenthesised group with nothing but arithmetic in it — the divisor in
		   calc(a / (b * c)). Reducing it lets the calc around it match next pass. */
    const grouped = out.match(/\(\s*([\d.]+(?:\s*[+\-*/]\s*[\d.]+)*)\s*\)/);
    if (grouped) {
      let inner;
      try {
        inner = Function(`"use strict";return (${grouped[1]})`)();
      } catch {
        return out;
      }
      if (typeof inner !== "number" || !Number.isFinite(inner)) return out;
      out = out.replace(grouped[0], String(Number(inner.toFixed(6))));
      continue;
    }
    break;
  }
  return out;
}

/**
 * Substitutes references until a value stands on its own. Innermost first, so a nested
 * fallback — the font stacks are var(--a, var(--b, "Georgia")) — collapses correctly.
 * A name the theme does not set belongs to the consuming app, and its fallback is what
 * a design tool should see.
 */
function resolve(value, values) {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    const reference = out.match(/var\((--[a-z0-9-]+)(?:,\s*([^()]*))?\)/);
    if (!reference) break;
    const [whole, name, fallback] = reference;
    const target = values.get(name);
    out = out.replace(whole, target ?? fallback ?? "");
    if (target === undefined && fallback === undefined) break;
  }
  return evaluate(out);
}

/**
 * A dashed custom-property name becomes the dotted path DTCG aliases use. The paired
 * line height goes to its own group rather than under the size it belongs to, because a
 * DTCG group holds tokens and a token holds a value — one node cannot be both.
 */
function dotted(name, prefixes = new Set()) {
  const bare = name.replace(/^--/, "");
  const paired = bare.match(/^text-(.+)--line-height$/);
  if (paired) return `lineHeight.${paired[1]}`;
  const path = bare.replaceAll("--", "-").replaceAll("-", ".");
  /* A name that other tokens extend is a group as well as a value, so its own value
	   sits at .base — accent, accent.strong, accent.soft.base. */
  return prefixes.has(bare) ? `${path}.base` : path;
}

/** Nests a token into its group. */
function place(root, path, token) {
  const steps = path.split(".");
  let at = root;
  for (const step of steps.slice(0, -1)) {
    if (typeof at[step] !== "object" || at[step] === null) at[step] = {};
    at = at[step];
  }
  at[steps.at(-1)] = token;
}

mkdirSync(OUT, { recursive: true });
const written = [];

for (const file of readdirSync(THEMES).sort()) {
  /* The template is a neutral starting point, not a look — nobody imports grey
	   placeholders into Figma as a design system. */
  if (file === "template.css") continue;
  if (!file.endsWith(".css")) continue;
  const name = file.replace(".css", "");
  const code = readFileSync(join(THEMES, file), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  const darkAt = code.indexOf('[data-mode="dark"]');
  const inlineAt = code.lastIndexOf("@theme inline");
  /* Dark is written twice — once for the attribute, once under prefers-color-scheme.
	   Read the attribute block only, or the same token arrives twice and the second
	   copy wins on nothing but source order. */
  const mediaAt = code.indexOf("@media (prefers-color-scheme");
  const darkEnd = mediaAt > darkAt ? mediaAt : inlineAt;

  const lightPairs = declarations(code.slice(0, darkAt));
  const darkPairs = declarations(code.slice(darkAt, darkEnd));

  /* Dark overrides light, the same way the cascade does. */
  const lightValues = new Map(lightPairs);
  const darkValues = new Map([...lightPairs, ...darkPairs]);

  const build = (pairs, values) => {
    /* Names that other tokens extend, so those can take a .base leaf. */
    /* The paired line heights are filed elsewhere, so they do not make a size step
		   into a group. */
    const names = pairs
      .map(([tokenName]) => tokenName.replace(/^--/, ""))
      .filter((tokenName) => !tokenName.endsWith("--line-height"));
    const prefixes = new Set(
      names.filter((candidate) =>
        names.some(
          (other) => other !== candidate && other.startsWith(`${candidate}-`),
        ),
      ),
    );

    const group = {};
    for (const [tokenName, raw] of pairs) {
      const alias = raw.match(/^var\((--[a-z0-9-]+)\)$/);
      if (alias && values.has(alias[1])) {
        /* An alias carries no $type: DTCG takes it from what it points at. */
        place(group, dotted(tokenName, prefixes), {
          $value: `{${dotted(alias[1], prefixes)}}`,
        });
        continue;
      }
      let value = resolve(raw, values);
      const type = typeOf(tokenName, value);
      /* A stack names its first family twice: once as the app hook's fallback and
			   again at the head of the stack itself. */
      if (type === "fontFamily") {
        const families = value.split(",").map((one) => one.trim());
        value = families
          .filter((one, at) => at === 0 || one !== families[at - 1])
          .join(", ");
      }
      place(group, dotted(tokenName, prefixes), { $type: type, $value: value });
    }
    return group;
  };

  /* Each set is complete rather than a diff: the dark block only overrides what
	   changes, but a design tool's mode needs a value for every token, and an alias
	   pointing at a light-only token has nothing to resolve to inside a diff. */
  const complete = new Map(lightPairs);
  for (const [tokenName, value] of darkPairs) complete.set(tokenName, value);

  const tokens = {
    $description: `Adire UI — the ${name} theme. Generated from styles/themes/${file}; edit the CSS, not this. Each set is complete, so light and dark can each be a mode.`,
    light: build(lightPairs, lightValues),
    dark: build([...complete], darkValues),
  };

  writeFileSync(
    join(OUT, `${name}.tokens.json`),
    `${JSON.stringify(tokens, null, 2)}\n`,
  );
  written.push(`tokens/${name}.tokens.json`);
}

console.info(`design tokens generated:\n  ${written.join("\n  ")}`);
