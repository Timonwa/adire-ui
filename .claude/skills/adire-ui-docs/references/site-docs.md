# How a docs page is built

The website's docs are MDX files in `apps/site/content/docs/`, one per page. `apps/site/AGENTS.md` has the full mechanics; this file holds what a writer needs.

## Contents

- Frontmatter
- The sidebar: `meta.json`
- Components a page can use
- Code fences
- Preview blocks
- The Markdown copy for AI tools
- Links, and moving or removing a page
- Check the page

## Frontmatter

Every page starts with frontmatter:

```yaml
---
title: "Button"
description: "A native button for actions, or a link styled as a button when you pass `href`."
---
```

- `title`: the page title, rendered as the page's only H1, and its sidebar label. Put the identifying words first.
- `description`: one sentence, under about 160 characters, unique to the page. It shows under the title, in the page's metadata and in `/llms.txt`. Mark every command, file, flag, prop, hook, and variable in it as inline code, as in the body, such as `init` or `adire-ui.json`: the page shows it as code, and metadata drops the backticks.
- `sidebarTitle`: optional, a shorter sidebar label, such as "Overview".
- `full`: optional, `true` for a page that uses the full width.

## The sidebar: `meta.json`

Each folder is a sidebar group, ordered by its `meta.json`:

- `title` names the group, and `pages` lists the files and folders by name, in sidebar order.
- `"..."` stands for every page not listed. The `base` and `composites` folders use it, so a new component page needs no entry there.
- `"[Text](url)"` adds a link, and `"external:[Text](url)"` one that leaves the site.
- `"---Title---"` starts a new group in the same folder, as Guides does. The pages before the first one sit above the groups with no heading.
- `"unlisted": true` keeps a folder's pages out of the sidebar, search, the sitemap, and `llms.txt`.
- `"flat": true` lists a group's links under a divider with no heading, for a few loose links such as Resources.

A page missing from a list that has no `"..."` still renders, but isn't in the sidebar. Add a new page to its folder's `meta.json` in the same change, and link to it from at least one other page.

## Components a page can use

A page can't import anything. It uses only these components, which the renderer passes to every page (`apps/site/src/ui/mdx/mdx-components.ts` and `apps/site/src/components/docs/docs-blocks.tsx`). Adire UI's own components appear only in preview blocks.

| Component                                                                                                    | Use it for                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<Callout type="…" title="…">`                                                                               | A notice. `type` is `note` (the default, an aside), `info`, `warning` (proceed with care), or `danger` (data loss or something that can't be undone)                                                                                                                                                        |
| `<PageTip label="…">`                                                                                        | The page's one tip, as the first thing in its body: a short label, such as "Theme tip", and a sentence or two of MDX. Give a page its own tip when there's one thing on it a reader should know first; without one, the page shows the AI tip under its description.                                        |
| `<Steps>` with `<Step>`                                                                                      | A long procedure whose steps hold code. Each `<Step>` starts with a `###` heading that begins with a verb                                                                                                                                                                                                   |
| `<Tabs items={[…]}>` with `<Tab value="…">`                                                                  | The same step for different setups, such as a package manager or framework, one tab each                                                                                                                                                                                                                    |
| `<Cards>` with `<Card title="…" href="…">`                                                                   | Related links at the end of a page, each card's body one sentence saying what's there                                                                                                                                                                                                                       |
| `<PageGrid folder="…" />`                                                                                    | An overview page's list of the pages in a folder                                                                                                                                                                                                                                                            |
| `<GuideGrid folder="…" />`                                                                                   | The Integrations and Theme parts overviews. The Guides overview is written by hand: what each group helps with, and where to go for anything else                                                                                                                                                           |
| `<ThemeList />`                                                                                              | The Themes page only                                                                                                                                                                                                                                                                                        |
| `<Install item="…" />`, `<PropsTable item="…" />`, `<SlotsTable item="…" />`, `<TypesAndExports item="…" />` | A component's install command, props, slots, and exports, read from the registry item `item` names, the name `npx adire-ui add` takes: `item="button"`, or `item="@adire-ui-firebase/data-table"` for the Firebase registry. Every block on a page names the same item, and an unknown name fails the build |
| `<PropsTable item="…" component="CardHeader" />`                                                             | The props of another component the item's file exports, under a `####` heading with its name. A name the file doesn't export fails the build. A part with no props of its own, such as TableRow, shows nothing, so leave it out                                                                             |
| `<ExportReference file="…" names="…" />`                                                                     | A utility page's API reference: the named exports of a registry file (path from `src/`), with each one's doc comment and definition                                                                                                                                                                         |

## Code fences

- Label every fence with its language: `bash`, `tsx`, `ts`, `css`, `json`, `text`.
- `title="<path>"` after the language names the file the block shows.
- `{2,4-6}` after the language highlights those lines.

## Preview blocks

A fence labeled `tsx preview` is a live example. `apps/site/scripts/build-examples.mjs` writes each one as a component, and the page renders it with its code beside it, so the code shown is the code that runs and `pnpm typecheck` covers it.

- **A whole file:** its imports and an `export default` component. The build fails on a block without `export default`.
- **Imports as an app writes them:** `@/ui/base/<name>`, `@/ui/composites/<name>`, or `@/lib/utils/` with one of the helper files `ADIRE_UI_IMPORT` names in that script, such as `cn` or `focus`. Any other `@/` import fails the build with its page and line, because a reader doesn't have that file.
- **Shared sample data** lives in `apps/site/content/examples/` and is imported as `"./<name>"`. Use it when several examples need the same rows.
- **A right-to-left example can export `English`** beside its Arabic `export default`: the same layout with English text and no `dir` or `lang`. The preview's toolbar then shows a **Language** dropdown (Arabic first) that swaps which one renders (`src/ui/mdx/ExampleLanguages.tsx`), and the code tab and the Markdown copy keep the whole file, so write the prose without pointing at the dropdown.
- **No elisions.** A preview block has to compile, so it never uses a comment in place of code.
- **The nearest heading before the block names it** for screen readers ("Add an icon example"), so put every preview under its own task heading.

## The Markdown copy for AI tools

Every page also ships as Markdown at `/markdown/<slug>.md`, which `/llms.txt` links with the page's description; Copy page and View as Markdown use the same copy. `getDocsPageMarkdown` in `apps/site/src/lib/server/data/docs-markdown.data.ts` writes it. Code fences pass through untouched. Outside them, each data block becomes the Markdown of what it shows: `<Install />` the command for each package manager, `<PropsTable />`, `<SlotsTable />`, and `<TypesAndExports />` their tables, each for the item its `item` names, `<PageGrid />` and `<Cards>` a list of links with their descriptions, and `<ThemeList />` its entries. A wrapper's tag lines, such as `<Steps>` or `<Callout>`, drop and its contents stay, with a Callout's `title` as bold text. So:

- Write prose that reads correctly without the components. Never write "use the tabs below" or a sentence that only a component completes.
- Keep a component's own tag on a line of its own, so the copy finds it. A new data block needs its Markdown in `getMarkdownBlocks`, or the copy drops it.

## Links, and moving or removing a page

- Link to another docs page by its site path: `/docs/<folder>/<page>`, such as `/docs/guides/forms`, with an anchor when it helps (`/docs/theming/fonts#…`).
- The site is a static export with no redirects. Before you rename, move, or remove a page, search `apps/site/content/` and the repo for links to its path and update every one. Update its `meta.json` in the same change.

## Check the page

Run `pnpm dev:site` and read the rendered page at `localhost:3000`: previews, tabs, callouts, and tables break in rendering more often than in the source. `pnpm --filter @adire-ui/site typecheck` builds and type-checks every preview block.
