import type { CSSProperties } from "react";

const HIGH_CONTRAST = "(prefers-contrast: more)";

/** The colors the page's own theme gives someone whose device asks for more contrast, as variables for one element's `style`. A page can't turn that setting on, so this reads its rules. Run it in the browser. */
export function readHighContrastColors(mode: "light" | "dark"): CSSProperties {
  const colors: Record<string, string> = {};
  const read = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && rule.conditionText === HIGH_CONTRAST)
        readTheme(rule.cssRules);
      else if (rule instanceof CSSGroupingRule) read(rule.cssRules);
    }
  };
  const readTheme = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (!(rule instanceof CSSStyleRule)) continue;
      const isForMode =
        rule.selectorText === ":root" ||
        (mode === "dark" && rule.selectorText === '[data-mode="dark"]');
      if (!isForMode) continue;
      for (const name of rule.style)
        if (name.startsWith("--")) {
          colors[name] = rule.style.getPropertyValue(name);
          /* Plain CSS, such as a key's border, reads the `--color-` name, which the page already worked out from the usual color. */
          colors[name.replace("--", "--color-")] = `var(${name})`;
        }
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      read(sheet.cssRules);
    } catch {
      /* A sheet from another site, such as a browser extension's, can't be read. */
    }
  }
  return colors as CSSProperties;
}
