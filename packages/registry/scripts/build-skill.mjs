// Writes the agent skill's list of components from registry.json, so an AI tool without
// Adire UI's MCP server still knows what exists. Runs before `adire build`, which ships it.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const COMPONENTS_FILE = "skills/adire-ui/references/components.md";

const SECTIONS = [
  {
    title: "Base",
    intro: "Components that render one element, in `<ui>/base/`.",
    folder: "src/base/",
  },
  {
    title: "Composites",
    intro: "Components built from others, in `<ui>/composites/`.",
    folder: "src/composites/",
  },
  {
    title: "Utilities",
    intro: "Helpers, in `<lib>/utils/`.",
    folder: "src/lib/",
  },
];

/** The components file as the manifest describes it now. */
export function buildComponentsList() {
  const { items } = JSON.parse(readFileSync(`${ROOT}registry.json`, "utf8"));
  /* Story items and -shared internals aren't installed on their own. */
  const listed = items.filter((item) => !/-(story|shared)$/.test(item.name));
  const lines = [
    "# Adire UI's components",
    "",
    "Every item `npx adire-ui add <name>` installs, by its install name. `<ui>` and `<lib>` are the import aliases in `adire-ui.json`. Call the MCP server's `get_component`, or read the installed file, for a component's props.",
    "",
    "This file is written by `pnpm build` from Adire UI's registry.",
  ];
  for (const section of SECTIONS) {
    const inSection = listed.filter((item) =>
      item.files[0]?.path.startsWith(section.folder),
    );
    lines.push("", `## ${section.title}`, "", section.intro, "");
    for (const item of inSection)
      lines.push(`- \`${item.name}\`: ${item.description}`);
  }
  const themes = listed.filter((item) =>
    item.files.some((file) => file.path.startsWith("src/css/themes/")),
  );
  lines.push(
    "",
    "## Themes",
    "",
    "Switch with `npx adire-ui theme <name>`.",
    "",
    ...themes.map(
      (item) =>
        `- \`${item.name.slice("theme-".length)}\`: ${item.description}`,
    ),
    "",
  );
  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(`${ROOT}${COMPONENTS_FILE}`, buildComponentsList());
  console.log(`Wrote ${COMPONENTS_FILE}.`);
}
