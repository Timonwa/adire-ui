// Builds registry/css/themes/ from styles/ and themes/: each theme names its style on its
// first line, and the style's two blocks replace the theme's @style placeholders.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "registry/css/themes";
const SHIPPED = ["default.css"];

/* The body of the first `selector {` block, which a style source holds exactly one of. */
function body(css, selector, file) {
  const start = css.indexOf(`${selector} {\n`);
  const end = css.indexOf("\n}", start);
  if (start === -1 || end === -1)
    throw new Error(`${file}: no "${selector} {" block`);
  return css.slice(start + selector.length + 3, end);
}

const styles = new Map();
for (const file of readdirSync("styles")) {
  const css = readFileSync(join("styles", file), "utf8");
  const name = file.replace(/\.css$/, "");
  styles.set(name, {
    label: name.charAt(0).toUpperCase() + name.slice(1),
    theme: body(css, "@theme", file),
    root: body(css, ":root", file),
  });
}

for (const file of readdirSync("themes")) {
  const src = readFileSync(join("themes", file), "utf8");
  const directive = src.match(/^\/\* @style ([a-z-]+) \*\/\n/);
  const style = directive && styles.get(directive[1]);
  if (!style)
    throw new Error(
      `${file}: first line must be /* @style <name> */ naming a style in styles/`,
    );
  const section = (part, what) =>
    `  /* ==== Style: ${style.label} (${what}) ==== */\n${part}\n  /* ==== End of style ==== */`;
  let out = src.slice(directive[0].length);
  for (const [slot, part, what] of [
    ["theme", style.theme, "corners, spacing, type, depth, motion"],
    ["root", style.root, "headings, body leading, layering"],
  ]) {
    const placeholder = `  /* @style ${slot} */`;
    if (out.split(placeholder).length !== 2)
      throw new Error(
        `${file}: needs exactly one "${placeholder.trim()}" line`,
      );
    out = out.replace(placeholder, section(part, what));
  }
  /* Only the default theme ships; the others are built only to prove they still build. */
  if (SHIPPED.includes(file)) writeFileSync(join(OUT, file), out);
}
