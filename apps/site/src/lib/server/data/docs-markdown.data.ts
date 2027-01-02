import "server-only";
import { ROUTES } from "@/lib/config/routes";
import {
  PACKAGE_MANAGERS,
  PACKAGE_RUNNERS,
} from "@/lib/constants/package-runner.constant";
import { getInstallDetails } from "@/lib/server/data/component-pages.data";
import {
  getDocsPageSource,
  getFolderPages,
  type DocsPageSource,
} from "@/lib/server/data/docs.data";
import {
  getExports,
  getFileExports,
  getProps,
  getRootElements,
  getSlots,
  takesOtherProps,
} from "@/lib/server/data/props.data";
import { resolveBlockItem } from "@/lib/server/data/registry.data";
import { listThemes } from "@/lib/server/data/themes.data";
import {
  getSiteTheme,
  getThemeValueGroup,
} from "@/lib/server/data/theme-values.data";
import type { ComponentEntry, ExportDoc } from "@/lib/types";
import { joinList } from "@/lib/utils/list.utils";
import { getPropsElement } from "@/lib/utils/props.utils";
import { getThemePreviewUrl } from "@/lib/utils/preview-url.utils";

/** A tag's attributes, from `name="…"`, `name='…'`, `name={"…"}` and `name={`…`}`. */
export type TagAttributes = Record<string, string>;

/** Each block's Markdown, given its tag's attributes; a block missing here is dropped. */
export type MarkdownBlocks = Record<
  string,
  (attributes: TagAttributes) => string
>;

/** Text in a code span, with a fence longer than any backtick run inside it. */
function code(text: string): string {
  const longest = Math.max(
    0,
    ...(text.match(/`+/g) ?? []).map((run) => run.length),
  );
  const fence = "`".repeat(longest + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

/* GFM ends a cell at any unescaped pipe, even inside a code span. */
const cell = (text: string) =>
  text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

function table(headers: string[], rows: string[][]): string {
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ].join("\n");
}

function installMarkdown(entry: ComponentEntry): string {
  const install = getInstallDetails(entry);
  const brings = [
    ...install.components.map((component) => code(component.title)),
    ...(install.helpers.length
      ? [
          `the ${joinList(install.helpers.map(code))} ${install.helpers.length === 1 ? "helper" : "helpers"}`,
        ]
      : []),
  ];
  const lead = brings.length
    ? `${entry.title} comes with what it uses: ${joinList(brings)}. Each lands in your app as a file you own.\n\n`
    : "";
  const commands = PACKAGE_MANAGERS.map(
    (manager) =>
      `- ${PACKAGE_RUNNERS[manager].label}: ${code(`${PACKAGE_RUNNERS[manager].run} adire-ui add ${entry.item}`)}`,
  );
  return `${lead}${commands.join("\n")}`;
}

function propsMarkdown(entry: ComponentEntry, component?: string): string {
  const title = component ?? entry.title;
  const props = getProps(entry, component);
  if (props.length === 0) return "";
  const { element, isLink } = getPropsElement(
    props,
    getRootElements(entry, component),
  );
  const lead = !takesOtherProps(entry, component)
    ? `${title} takes these props:`
    : `${title} also takes every prop of ${element ? code(`<${element}>`) : "the element it renders"}${isLink ? `, or of ${code("<a>")} when it has an ${code("href")}` : ""}, including ${code("ref")}.`;
  const rows = props.map((prop) => [
    `${code(prop.name)}${prop.required ? " (required)" : ""}`,
    code(prop.type),
    prop.defaultValue ? code(prop.defaultValue) : "–",
    prop.description || "–",
  ]);
  return `${lead}\n\n${table(["Prop", "Type", "Default", "What it's for"], rows)}`;
}

function slotsMarkdown(entry: ComponentEntry): string {
  const slots = getSlots(entry);
  const [first] = slots;
  if (!first) return "";
  const lead = `Each part carries a ${code("data-slot")}, so a selector such as ${code(`[data-slot="${first.slot}"]`)} in your ${code("overrides.css")} styles every instance of it.`;
  const rows = slots.map((slot) => [
    code(slot.slot),
    slot.element ? code(slot.element) : "–",
    slot.description || "–",
  ]);
  return `${lead}\n\n${table(["Slot", "Element", "What it is"], rows)}`;
}

function exportsMarkdown(entry: ComponentEntry): string {
  const fileName = entry.path.split("/").pop() ?? entry.path;
  return `Everything ${code(fileName)} exports, so your own components can take the same props and values.\n\n${exportsTableMarkdown(getExports(entry))}`;
}

function exportsTableMarkdown(exports: ExportDoc[]): string {
  const rows = exports.map((item) => [
    code(item.name),
    item.kind,
    item.description || "–",
  ]);
  const definitions = exports.flatMap((item) => {
    if (!item.shape) return [];
    const body =
      item.shape.kind === "code"
        ? `\`\`\`ts\n${item.shape.code}\n\`\`\``
        : table(
            ["Field", "Type", "Default", "What it's for"],
            item.shape.members.map((member) => [
              code(`${member.name}${member.optional ? "?" : ""}`),
              code(member.type),
              member.defaultValue ? code(member.defaultValue) : "–",
              member.description || "–",
            ]),
          );
    return [`#### ${code(item.name)}\n\n${body}`];
  });
  return [
    table(["Export", "Kind", "What it's for"], rows),
    ...definitions,
  ].join("\n\n");
}

function pageGridMarkdown(folder: string): string {
  return getFolderPages(folder)
    .map((link) => {
      const description = getDocsPageSource(
        link.href.replace(/^\/docs\//, ""),
      )?.description;
      return `- [${link.title}](${link.href})${description ? `: ${description}` : ""}`;
    })
    .join("\n");
}

function themesMarkdown(): string {
  return listThemes()
    .map((theme) => {
      const fonts = theme.fonts
        ? theme.fonts.headings === theme.fonts.body
          ? `${theme.fonts.headings} throughout`
          : `Headings: ${theme.fonts.headings}; body text: ${theme.fonts.body}`
        : null;
      const details = [
        theme.style &&
          `- Style: ${theme.style}${theme.styleNote ? `: ${theme.styleNote}` : ""}`,
        theme.colors.length > 0 &&
          `- Colors: ${theme.colors.map((color) => `${code(color.hex)} (${color.name})`).join(", ")}`,
        fonts && `- Fonts: ${fonts}`,
        `- Install: ${code(`npx adire-ui theme ${theme.name}`)}`,
        theme.preset &&
          `- Preset: ${code(theme.preset)} ([open in the builder](${ROUTES.site.builder}?preset=${theme.preset}))`,
        `- Preview: [open full preview](${getThemePreviewUrl(theme.name)})`,
      ].filter((line): line is string => typeof line === "string");
      return [
        `## ${theme.title}`,
        theme.isDefault && `Installed by ${code("npx adire-ui init")}.`,
        theme.suits && `Suits ${theme.suits}`,
        details.join("\n"),
      ]
        .filter((part): part is string => typeof part === "string")
        .join("\n\n");
    })
    .join("\n\n");
}

function themeValuesMarkdown(name: string): string {
  const group = getThemeValueGroup(name);
  if (group.kind === "strips") {
    return table(
      [group.head, "Variables", "What it's for"],
      group.rows.map((row) => [
        code(row.title),
        row.swatches.map((swatch) => code(swatch.name)).join(", "),
        row.description,
      ]),
    );
  }
  const theme = getSiteTheme();
  const hasClass = group.entries.some((entry) => entry.className);
  return table(
    [
      "Variable",
      ...(group.hasValue ? ["Value"] : []),
      ...(hasClass ? ["Class"] : []),
      "What it's for",
    ],
    group.entries.map((entry) => [
      code(entry.name),
      ...(group.hasValue ? [code(theme.getValue(entry.name))] : []),
      ...(hasClass ? [entry.className ? code(entry.className) : "–"] : []),
      entry.description,
    ]),
  );
}

/** The blocks that document one registry item, each naming it with `item`, as `DOCS_BLOCKS` renders them. */
export const ITEM_BLOCKS = [
  "Install",
  "PropsTable",
  "SlotsTable",
  "TypesAndExports",
] as const;

/** The blocks any page may use, as `DOCS_BLOCKS` renders them; an item block throws on an unknown `item`. */
export function getMarkdownBlocks(): MarkdownBlocks {
  return {
    Install: ({ item }) => installMarkdown(resolveBlockItem(item)),
    PropsTable: ({ item, component }) =>
      propsMarkdown(resolveBlockItem(item), component),
    SlotsTable: ({ item }) => slotsMarkdown(resolveBlockItem(item)),
    TypesAndExports: ({ item }) => exportsMarkdown(resolveBlockItem(item)),
    ExportReference: ({ file, names }) =>
      file === undefined || names === undefined
        ? ""
        : exportsTableMarkdown(
            getFileExports(
              file,
              names.split(",").map((name) => name.trim()),
            ),
          ),
    PageGrid: ({ folder }) =>
      folder === undefined ? "" : pageGridMarkdown(folder),
    GuideGrid: ({ folder }) =>
      folder === undefined ? "" : pageGridMarkdown(folder),
    ThemeList: themesMarkdown,
    ThemeValues: ({ group }) =>
      group === undefined ? "" : themeValuesMarkdown(group),
  };
}

const ATTRIBUTE =
  /([A-Za-z][\w-]*)=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{"([^"]*)"\})/g;

function parseAttributes(source: string): TagAttributes {
  const attributes: TagAttributes = {};
  for (const [, name = "", ...values] of source.matchAll(ATTRIBUTE)) {
    attributes[name] = values.find((value) => value !== undefined) ?? "";
  }
  return attributes;
}

const FENCE_OPEN = /^[ \t]*(`{3,}|~{3,})/;
/* A line that is only a component's tag, such as <Steps>, </Step> or <Callout type="note">. */
const TAG_LINE = /^[ \t]*<(\/?)([A-Z][\w.]*)([^\n]*?)(\/?)>[ \t]*$/;
const CARD_LINE = /^[ \t]*<Card\b([^\n]*?)>(.*)<\/Card>[ \t]*$/;

const cardItem = (attributes: TagAttributes, body: string) =>
  `- [${attributes.title ?? attributes.href ?? ""}](${attributes.href ?? ""})${body ? `: ${body}` : ""}`;

/* Prettier wraps a long component tag over several lines; outside fences, join each back
   into one line so it's read as a tag rather than copied as text. */
function joinWrappedTags(lines: string[]): string[] {
  const joined: string[] = [];
  let fence: string | null = null;
  let open: string[] | null = null;
  for (const line of lines) {
    if (open) {
      open.push(line.trim());
      if (/>[ \t]*$/.test(line)) {
        joined.push(open.join(" ").replace(/ (\/?>)$/, "$1"));
        open = null;
      }
      continue;
    }
    const marker = line.match(/^[ \t]*(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker[0] ?? "`";
      else if (marker[0] === fence) fence = null;
      joined.push(line);
      continue;
    }
    if (!fence && /^[ \t]*<[A-Z][\w.]*(\s[^>]*)?$/.test(line)) {
      open = [line.trimEnd()];
      continue;
    }
    joined.push(line);
  }
  if (open) joined.push(...open);
  return joined;
}

/**
 * The page as plain Markdown. Code fences pass through untouched; outside them, each block's
 * tag becomes its Markdown, cards become a list of links, and other tags drop, keeping what they wrap.
 */
export function toMarkdown(body: string, blocks: MarkdownBlocks = {}): string {
  const lines = joinWrappedTags(body.split("\n"));
  const out: string[] = [];
  /* Removed tags leave their blank lines behind, so blanks outside fences collapse to one. */
  const push = (text: string) => {
    for (const line of text.split("\n")) {
      if (line.trim() === "" && (out.length === 0 || out.at(-1) === ""))
        continue;
      out.push(line.trim() === "" ? "" : line);
    }
  };
  let fence: { char: string; length: number } | null = null;
  let card: { attributes: TagAttributes; body: string[] } | null = null;

  for (const line of lines) {
    if (fence) {
      out.push(line);
      const close = line.match(/^[ \t]*(`{3,}|~{3,})[ \t]*$/)?.[1];
      if (close?.[0] === fence.char && close.length >= fence.length)
        fence = null;
      continue;
    }
    const open = line.match(FENCE_OPEN)?.[1];
    if (open && !card) {
      fence = { char: open[0] ?? "`", length: open.length };
      out.push(line);
      continue;
    }
    const inlineCard = line.match(CARD_LINE);
    if (inlineCard) {
      push(
        cardItem(
          parseAttributes(inlineCard[1] ?? ""),
          (inlineCard[2] ?? "").trim(),
        ),
      );
      continue;
    }
    const tag = line.match(TAG_LINE);
    if (card) {
      if (tag?.[1] === "/" && tag[2] === "Card") {
        push(cardItem(card.attributes, card.body.join(" ")));
        card = null;
      } else if (line.trim()) {
        card.body.push(line.trim());
      }
      continue;
    }
    if (!tag) {
      push(line);
      continue;
    }
    const [, closing, name = "", rawAttributes = "", selfClosing] = tag;
    if (closing) continue;
    const attributes = parseAttributes(rawAttributes);
    if (name === "Card") {
      if (selfClosing) push(cardItem(attributes, ""));
      else card = { attributes, body: [] };
      continue;
    }
    const block = blocks[name];
    if (block) {
      const markdown = block(attributes).trim();
      if (markdown) push(`\n${markdown}\n`);
      continue;
    }
    /* A wrapper's title or label, such as a Callout's or a PageTip's, is text the reader sees. */
    const heading = attributes.title ?? attributes.label;
    if (!selfClosing && heading) push(`**${heading}**\n`);
  }
  if (card) push(cardItem(card.attributes, card.body.join(" ")));
  while (out.at(-1) === "") out.pop();
  return `${out.join("\n")}\n`;
}

/** Every `item` the page's item blocks name, in page order, read as the Markdown copy reads its tags. */
export function getBlockItems(body: string): string[] {
  const items: string[] = [];
  const record = ({ item }: TagAttributes) => {
    if (item !== undefined) items.push(item);
    return "";
  };
  toMarkdown(
    body,
    Object.fromEntries(ITEM_BLOCKS.map((name) => [name, record])),
  );
  return items;
}

/** The component a page documents: the one its first item block names, for the Source and Storybook links. */
export function getPageComponent(
  source: DocsPageSource,
): ComponentEntry | null {
  const [first] = getBlockItems(source.body);
  return first === undefined ? null : resolveBlockItem(first);
}

/** The whole page as Markdown, for Copy page, View as Markdown and /markdown/<slug>.md. */
export function getDocsPageMarkdown(source: DocsPageSource): string {
  const markdown = toMarkdown(source.body, getMarkdownBlocks());
  return `# ${source.title}\n\n${source.description}\n\n${markdown}`;
}
