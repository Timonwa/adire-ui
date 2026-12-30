// Writes every theme out as design tokens in the W3C format, 2025.10: one file per theme with a
// set per mode (light, dark, and each in high contrast), which Style Dictionary and other
// token tools read, and a folder per theme of Figma files, one per mode, in the shape
// Figma's own variables import takes. The CSS stays the source of truth; the conversion
// is the CLI's, so `adire-ui theme tokens` and the theme builder write the same files.
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TOKEN_MODES,
  figmaTokenFiles,
  themeTokenSets,
  tokenDocument,
} from "../../cli/dist/design-tokens.js";

const THEMES = fileURLToPath(new URL("../src/css/themes", import.meta.url));
const OUT = fileURLToPath(new URL("../tokens", import.meta.url));

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

mkdirSync(OUT, { recursive: true });
rmSync(join(OUT, "figma"), { recursive: true, force: true });
const written = [];

for (const file of readdirSync(THEMES).sort()) {
  if (!file.endsWith(".css")) continue;
  const name = file.replace(".css", "");
  const sets = themeTokenSets(readFileSync(join(THEMES, file), "utf8"));

  writeFileSync(
    join(OUT, `${name}.tokens.json`),
    json(
      tokenDocument(
        sets,
        `Adire UI's ${name} theme in the W3C Design Tokens format, 2025.10. Generated from themes/${file} and its style in styles/; edit the CSS, not this. Each top-level group is one mode, complete. Where the format holds only part of a value, such as a heading size that follows the window, $extensions has its CSS.`,
      ),
    ),
  );
  written.push(`tokens/${name}.tokens.json`);

  /* Figma names each mode after its file, so the files are named for the modes. */
  const figmaDir = join(OUT, "figma", name);
  mkdirSync(figmaDir, { recursive: true });
  const files = figmaTokenFiles(sets);
  for (const mode of TOKEN_MODES) {
    writeFileSync(join(figmaDir, `${mode}.tokens.json`), json(files[mode]));
  }
  written.push(`tokens/figma/${name}/ (${TOKEN_MODES.join(", ")})`);
}

console.info(`design tokens generated:\n  ${written.join("\n  ")}`);
