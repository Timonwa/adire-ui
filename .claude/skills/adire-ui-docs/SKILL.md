---
name: adire-ui-docs
description: How Adire UI's technical documentation is written. Covers the website's docs pages in apps/site/content/docs/, the READMEs, CONTRIBUTING.md, SECURITY.md, the AGENTS.md files and project skills, code and prop comments, registry.json descriptions, changesets, commits, and PRs. Also holds Adire UI's voice and its shared wording, which the website's own copy, the blog, and the CLI's messages follow too. Use before writing or updating any of them.
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Write Adire UI's documentation

Use this skill when you write or update any of Adire UI's technical documentation: a docs page on the website, a README, `CONTRIBUTING.md`, `SECURITY.md`, an `AGENTS.md` or a project skill, a code comment, a `registry.json` description, a changeset, a commit message, or a pull request. It's for maintainers, outside contributors, and the coding agents they work with. For the website's own copy, such as the landing page, the blog, and the CLI's messages, follow [references/voice.md](references/voice.md); the rest of this skill is about documentation.

The rules here apply every time. Lookup material is in `references/`:

- [references/voice.md](references/voice.md): how Adire UI sounds, the sentence that introduces it, what it says about itself, and one word for each thing. Read it before writing anything.
- [references/where-it-goes.md](references/where-it-goes.md): which file each reader opens, and where each kind of text shows up (cards, props tables, the MCP server, `llms.txt`).
- [references/site-docs.md](references/site-docs.md): how a docs page is built: frontmatter, `meta.json`, the MDX components, preview blocks, the Markdown copy for AI tools and moving a page.
- [references/word-lists.md](references/word-lists.md): words and phrases to cut, with plain replacements.

Adire UI's docs follow the Google developer documentation style guide. This skill adds Adire UI's own rules on top, and in two places Adire UI does it differently, which win: no em dashes, and placeholders in lowercase angle brackets. For anything this skill doesn't cover, Google's guide is the answer.

## Before you write

1. **Name the reader and what they leave able to do.** "An app developer who wants a confirm step before deleting a row" is a reader; "developers" is not. Then decide what's out of scope and where it lives, so you can link it instead of covering it. [references/where-it-goes.md](references/where-it-goes.md) says which file each reader opens.
2. **Take every fact from the code.** Read each prop, default, type, command, flag, path, label, and behavior in the source: the component file, its stories and tests, `registry.json`, `package.json`, `packages/cli/src/`. Never take a fact from memory or from another page, even one on the same site. Run every command you document. Mark anything you couldn't check, and say so when you hand the work back.
3. **Decide: from scratch or update.** From scratch means a new file or one you're replacing: start from a blank page, with the old file as context only, never as a source of facts, shape, or wording. An update keeps what's still true and specific to the file, and corrects the rest, in this order: structure, then facts, then sentences, then consistency, then links and rendering.
4. **Outline before you draft** anything longer than a few paragraphs: the headings first, then the prose.

## House rules

- **American English:** color, gray, behavior, center, canceled.
- **Sentence case** for every title, heading, table header, label, and link text.
- **Oxford comma:** "light, dark, and high contrast".
- **No em dashes.** Use a comma, a colon, parentheses, or a new sentence.
- **Never hard-wrap prose** in Markdown or MDX: one physical line per paragraph or list item.
- **Describe Adire UI by what it does**, as `FEATURES.md` does. Never compare it with other component libraries. Name any tool the reader uses, such as a router, an icon set, or a React API.
- **Framework-neutral:** Adire UI works in any React setup, so a framework appears only as one example beside the general case (AGENTS.md, Code).
- **Never name a private project.** Write "projects that test Adire UI".
- **Docs describe how Adire UI works now.** No roadmap, no migration notes, no "coming soon". What an app developer needs goes on the website.

## Use Adire UI's terms

Use one term per concept, defined once and then used exactly. A synonym reads as a second concept. These are Adire UI's:

- **Tiers:** base, composites, blocks, and templates, each built from the one before it. Name a tier by its bare name: "base", "composites", and later "blocks" and "templates", never "base components" or "composite components". Everything Adire UI ships is a component: "a component in base", "a composite". Say "item" only for a registry entry.
  - **Base:** renders one element, such as a button or an input, in `packages/registry/src/base/`. The one exception is a component that only sets several of the same base component side by side, such as AvatarGroup.
  - **Composite:** anything put together from other components, such as a dialog or a data table, in `packages/registry/src/composites/`.
  - **Block:** a page section built from composites.
  - **Template:** a whole page built from blocks.
- **Item:** an entry in the registry, which `npx adire-ui add` installs.
- **Style:** corners, spacing, type sizes, depth, and motion, one file in `packages/registry/styles/`. List them in the order AGENTS.md, Naming gives.
- **Theme:** a style plus colors and fonts, one CSS file the app owns.
- **Role:** a color variable named for its use, such as `--accent`, `--bg`, or `--on-accent`.
- **Mode:** light, dark, or system, each with a high-contrast variant.
- **App:** the project that installs Adire UI.

In the website's docs, "you" is the developer and "the reader" is the person using their app. Name the project "Adire UI" (possessive "Adire UI's"), never "Adire" alone or "we", and write code names as `adire-ui` (`npx adire-ui`, `adire-ui.json`, `@adire-ui/…`). Write every tool and framework name the way it writes itself: Next.js (never "Next"), Tailwind CSS, Node.js, React Router, TanStack Start. Link only where the reader needs the link to understand the sentence or to act on it, such as a step that says to run a command, or a term the sentence doesn't explain. Apply that test on every page, including ones nobody named: add the link wherever the reader needs it, and leave a passing mention plain. Where a reader may not know a command is Adire UI's CLI, say so in words. Expand an abbreviation on its first use on each page ("right-to-left (RTL)"), since readers land on any page from search.

## Write plain sentences

- **Talk to a developer in a developer's terms.** Name the prop, the element, the type, and what the code does: "Pass the label as `children`", never "Give it the words that say what it does". No figures of speech in an explanation.
- **Keep sentences short.** Average 15 to 20 words, and mix short and long. Split any sentence over 25 words, or over 20 in a procedure step. Two "and"s usually means two sentences.
- **One idea per paragraph**, five sentences at most.
- **Active voice and present tense:** "`init` adds the line", not "the line will be added".
- **Instructions are imperatives:** "Run `init` in your app's folder", not "You'll want to run…".
- **Concrete over vague:** name the file, the prop, and the value. "Rows per page", not "some paging options"; "retries three times", not "a few times".
- **Keep yourself out of it:** no anecdotes, jokes, or persuasion.
- **Cut minimizers and filler:** simply, just, easy, obviously, basically, actually, of course, "note that". A minimizer tells a reader who's stuck that they shouldn't be.
- **No marketing adjectives:** powerful, seamless, robust, lightweight, modern, effortless, beautiful. Say what it does instead.

### Cut the machine-written tells

Most of these are padding whoever wrote them. Read each sentence as if you were saying it to the reader, and reword anything a person wouldn't say. [references/word-lists.md](references/word-lists.md) has the full lists.

- **A claim with nothing behind it:** a sentence saying something is important instead of showing why, or a claim with no example, file, or test behind it. Check that every link, file, and command you cite exists and says what you claim.
- **Padding words and phrases:** delve, leverage, utilize, robust, comprehensive, crucial, furthermore, moreover, "It's worth noting that", "At its core", "Whether you're a X, Y or Z", "It's not just X, it's Y".
- **Structural tells:** every list exactly three items, every section the same length, a first sentence that restates its heading, bold scattered through sentences, and a closing paragraph that restates the page or congratulates the reader.

## Shape a page

- **One need per page.** A page teaches, walks through a task, lists facts for lookup, or explains why, and doesn't mix them. A component page is reference with task-shaped examples; a guide walks through one task. Fix a mixed page by moving the stray part to the page it belongs on and linking it, not by deleting it.
- **Lead with what the reader needs.** The first sentence carries information: what the page gets them, or the answer. No "This page explains…".
- **Headings say what's under them**, in the words a reader would search for. A task heading starts with a bare verb ("Connect your router", not "Connecting your router"); a lookup or concept heading is a noun phrase ("Density", "Design tokens"). Keep the headings on one page parallel, and never skip a level. The website renders the frontmatter `title` as the page's only H1, so a page's own headings start at `##`.
- **A procedure is a numbered list**, introduced by a sentence. One action per step, the place before the action ("In your app's folder, run…"), and the result the reader should see. An optional step starts with "Optional:". A one-step task is a sentence, not a list of one. Past about 7 to 10 steps, split it under two headings.
- **Notices are rare.** Use a `<Callout>` only for what the reader must not miss, and never two in a row; three on a page means the page needs reorganizing. A warning goes inside the step it applies to, before the action, and says what to do. The types are in [references/site-docs.md](references/site-docs.md).
- **A table gets a sentence before it**, because not every screen reader announces a table. Use a table for anything compared across the same columns, bullets for three or more parallel items and prose for an argument.
- **Formatting carries meaning.** **Bold** marks interface labels and run-in labels at the start of a bullet. _Italics_ mark a term at the point it's defined. `Code` marks every identifier, path, command, flag, prop, and value, and nothing else.
- **No directional words.** Name the section, table, or example, not "above" or "below", and never rely on color or position alone.
- **Links make sense on their own:** "[Connect your router](/docs/guides/connect-your-router)", never "click here".
- **Link a file Adire UI ships to its copy on GitHub only where the page sends the reader to read it**, such as "the full list of names is in `theme-variables.json`" or a link to the theme and style files (`https://github.com/Timonwa/adire-ui/blob/main/<path>`, or `tree/main` for a folder). A passing mention, such as a file `init` writes, stays unlinked.
- **No images of text, code, or terminal output.** Use text. Every meaningful image has alt text.
- **No dead ends.** A guide ends with Next steps: a short list of links, each saying what the reader finds there. A component page ends with Related cards. Related or Next steps is always the last section on a page; nothing, a reference section included, goes after it. No summary and no congratulations.

## Write code samples

Readers copy a sample before they read the paragraph that introduces it, so it has to work as pasted.

- **Prose before every block:** one sentence saying what the block does, usually ending in a colon. The page should read correctly with every block collapsed.
- **One sample, one point.** A sample showing three props at once shows none of them.
- **A whole-file sample names its file and includes its imports**, through the aliases `init` sets up (`import { Button } from "@/ui/base/button";`). On the website, name the file with `title="<path>"` on the fence; in a README, start the block with the path as a comment.
- **A fragment** of a line or two is fine when the sentence before it names the component and the point is one prop.
- **Elide with a comment in the sample's language** (`{/* cards */}`, `// your routes`), never `...` or invented calls. Never leave the thing being shown as a comment.
- **Match the API exactly.** Read every prop, type, and default from the source at the time of writing.
- **Placeholders are lowercase in angle brackets** (`<component>-<part>`, `<path-to-adire-ui>`), followed by a sentence saying what to replace each with.
- **Example values are safe:** African sample names (such as Adeola Lawal or Gbemi Haruna), `example.com` addresses, links to `#`, and never a real credential or internal host.
- **Shell commands:** one command per block when the reader checks each, no `$` prompt, and output never in the same block as the command.
- **Show the result, not a log.** Say what the reader sees. Show output only in its own `text` block, and only when it holds no counts, versions, or timings that change. Where a step often fails, show the error and the fix.
- **Comments in a sample explain the non-obvious**, never the syntax.
- **Label every fence** with one name per language: `bash`, `tsx`, `ts`, `css`, `json`, `text`. Prettier formats the code in fences, so run `pnpm format`.

## Write a component page

Research before writing: the component file first, then its stories and any tests it has, its `registry.json` entry, the components and helpers it imports, and the scales and tokens it reads. Take every fact from them, never from another docs page.

Then review the text the page pulls from the code, because it's part of the page. The props table shows each prop's doc comment and default, Types and exports shows each export's doc comment, and the MCP server's docs show each `argTypes` description and fall back to the prop's doc comment. Give every prop and export a doc comment, edit any that's vague, wrong, or only restates the name, and do the same for the `argTypes` descriptions. Give a prop a `@default` tag when its default is set outside the component's destructuring, such as in a part it's passed to, or when the destructured default is a name that doesn't show the value, such as a module-level function. A written tag wins over the destructured default in the props table and the MCP docs. Write code text as backticks, use no em dashes, and keep each to one or two sentences. These edits change `packages/registry/`, so run `pnpm build` and add a changeset (AGENTS.md, Workflow).

The outline, in this order:

1. **Frontmatter:** `title` (the component's name) and a one-sentence `description`.
2. **One preview**, with no heading, of the component the way a real product uses it. What that takes depends on the component, in base and composites alike: a button is one button, checkboxes and radios are a few that answer one question, and a card has its image, title, description, body, and footer. Add nothing around it that it doesn't need, such as a card around a button. This differs from Storybook, where `Default` is the least code the component needs.
3. **Install:** `<Install item="<item>" />`, then an import block naming every component the file exports, so the reader sees all the parts they now have. `<item>` is the registry item, the name `npx adire-ui add` takes (`button`, or `@adire-ui-firebase/data-table` for a Firebase twin). Every block on the page names the same item; the page layout takes its Source and Storybook links from the first one.
4. **Usage:** how to build that example: its code, then a sentence for each part, if it has parts, saying what it's for and whether it can be left out, and one for each prop most apps set.
5. **When to use it:** what it's for, then the components that do nearby jobs, introduced as "These do nearby jobs:", never "For anything else", which reads as the only alternatives. Each item links its component and says how it relates to this one, such as being built on it or doing a job this one can't.
6. **Examples:** see the list after this one.
7. **Accessibility:** what the component handles, your part as the developer, and a **Keyboard** table. Write each key as `<kbd>`, such as `<kbd>Tab</kbd>` and `<kbd>Enter</kbd>`, except the arrows, which are plain text: "Arrow keys".
8. **Styling:** how to style the component: `className`, an `overrides.css` example that links to the slots (`[Slots](#slots)`), editing the file, and a link to the tokens (`[Tokens](#tokens)`) for changing it through the theme.
9. **API reference**, the second-to-last section, with four `###` parts in this order: **Props** (`<PropsTable item="<item>" />`, then every part with props of its own gets a table, `<PropsTable item="<item>" component="<Part>" />`, under a `####` heading with the part's name), **Slots** (`<SlotsTable item="<item>" />`), **Tokens** (a table of each token the component reads and what for, with a sentence before it) and **Types and exports** (`<TypesAndExports item="<item>" />`). `<SlotsTable />` takes each `data-slot` from the component's file and the files it re-exports parts from, with the comment above it as its description. `<TypesAndExports />` gives each export an expandable definition: an object type's fields, or a type's, function's, or constant's definition.

   Only lookup material goes under API reference: what a reader looks up about the component's interface, the way established libraries' references hold props, styling hooks (slots, data attributes, CSS variables, and tokens) and types. Guidance, examples, and accessibility stay in their own sections; the Keyboard table stays under Accessibility.

10. **Related:** `<Cards>`, the last section on the page.

The page layout adds the Source and Storybook links, so don't write them. There's no playground; Storybook's controls fill that need.

Examples:

- **Each is a `tsx preview` block:** a whole file with `@/ui/…` imports and an `export default` component. The build runs that block, so the code shown is the code that runs. [references/site-docs.md](references/site-docs.md) has the mechanics.
- **One task heading per idea** ("Add an icon", not "Icons"), with the prose naming the prop.
- **A ladder goes side by side in one preview:** every size, variant, or tone in one block.
- **Handlers, `className`, `ref`, and small booleans** stay in the props table, not in examples of their own.
- **An exported helper gets its own example**, such as Button's `getButtonClasses`.
- **Show right-to-left only where it matters to this component:** something works or moves differently, such as arrow keys that swap, an icon that flips, a slider that fills from the other end, or a panel that opens from the other side. Leave it out when only the text and spacing change sides, as on Badge, Input, or Card, because every component does that. When there is one, it's the last example and shows only what changes. Write its visible text in Arabic, put `lang="ar"` beside `dir="rtl"` on the wrapper so screen readers pronounce it, and give the English meaning in the prose before it. Beside the Arabic `export default`, the file can export `English`: the same layout with its text in English and no `dir` or `lang`. The preview then shows a **Language** dropdown, Arabic first, and the code tab shows the whole file.
- **How many:** about 6 to 10 for a simple component, 12 to 18 for a large one.
- **Only this component:** import another only when this one can't work without it. The opening preview and Usage can also use one that belongs inside this component in a real product, such as a button in a card's footer. A layout wrapper is fine; one that should span the width says `w-full`.
- **Sample data** reads fine as plain text (a name, a category, a number), with African sample names. Values come from the world of adire, the Yoruba indigo-dyed cloth: dyers, patterns, markets, in everyday words ("Save the pattern", "Adeola's dye works"). This applies to sample values only; explanations use plain technical terms.
- **Never describe behavior the component doesn't have.** Verify every prop, default, and behavior in its file.

### Write a utility page

A utility is a helper or hook that works without the component it ships with, so an app can use it in its own code: one in `packages/registry/src/lib/`, in a `*-shared.tsx` file, or exported from a component's file, such as Avatar's `getInitialsFromName`. Its page is in `apps/site/content/docs/utilities/`, and its component's page keeps its example and links to it. A helper that only makes sense with its component, such as Button's `getButtonClasses` or Toast's `toast`, stays on that component's page. A utility renders nothing, so its page has no preview, Slots, or Tokens. The outline, in this order:

1. **Frontmatter:** `title` (the export's name, such as `useEscapeKey`, or the file's name for a file of helpers, such as `number`) and a one-sentence `description`.
2. **Install:** a sentence and a `bash` block with `npx adire-ui add <item>`, the registry item that ships it, such as `cn` or `focus`. Say which components install it for you.
3. **Usage:** an import block, then a call in a short `tsx` block, each with a sentence before it.
4. **When to use it:** what it's for, then the utilities that do nearby jobs, introduced and written as on a component page.
5. **Examples:** `###` task headings, each with prose naming the option and a `tsx` block. Use a `tsx preview` only when the example renders something worth seeing. About 3 to 8.
6. **Accessibility:** only for a utility that exists for keyboard, focus, or announcements, such as `useEscapeKey`: what it handles and what stays with the caller.
7. **API reference:** a sentence, then `<ExportReference file="<path from src>" names="<export>, <type>" />`, listing the utility and the types its options and return use. It reads each export's doc comment and definition from the code.
8. **Related:** `<Cards>`, the last section on the page.

The utility's doc comments follow the same rules as a component's: every export, option, and return field gets one, with `@default` tags where needed.

### Update everything with the page

A component's text lives in more files than its page. Writing or updating the page includes each of these, in the same change, and so does creating or changing the component itself (the `adire-ui-components` skill's checklist):

1. The page's `.mdx`, its frontmatter `description`, and any shared sample data in `apps/site/content/examples/`. The overview pages' cards take each page's `title` and `description`, clamped to two lines, so lead the description with what the reader most needs.
2. The doc comments in the component file, with `@default` tags for defaults set outside its destructuring, and a one-line comment just above each `data-slot` saying what the part is, which `<SlotsTable />` shows.
3. The story file's `argTypes` descriptions and each story's doc comment.
4. The item's `title` and `description` in `packages/registry/registry.json`, and its `-story` item. The description's first sentence is a card line, so it stands alone.
5. For a Firebase twin: the same comments and stories mirrored, its entry in `packages/registry/firebase/registry.json`, and `firebase/README.md` and its unlisted page when users would notice.
6. `FEATURES.md` and `README.md` where they describe the component.
7. Any other page that describes or links to it, such as a guide or another page's Related cards: search `apps/site/content/` for its name.
8. `pnpm build` to refresh `r/`, and a changeset for any change in `packages/registry/` (AGENTS.md, Workflow).

## Keep it true

- **No counts of things that grow.** Link to where they're listed, or say "every".
- **No copy of what a command or file already shows.** Name the command or file.
- **No words that expire:** "currently", "for now", "yet", "coming soon".
- **Requirements as the minimum:** user docs read `engines` ("Node.js 22 or later"); contributor and agent files name the version's source ("the version in `.nvmrc`").
- **Installed components are the app's own code.** Never describe a part as fixed: editing the file always works, and a prop is the shortcut for changing it per use.
- **The base stylesheets can be edited too.** Tell a user that editing `index.css` and its partials works but makes every update a merge, so changes belong in the theme file or `overrides.css`. Only instructions for AI tools say never to edit them.
- **One home per fact.** Put a fact in the file its reader opens, once, and link to it from anywhere else.
- **Change the docs in the same commit as the code they describe**, and update `FEATURES.md` in the same change as a feature it describes.

## Write code comments

- **Say the reason the code can't show:** one line by default, up to three when it needs more, five at most for something critical. Never restate the name, type, or behavior. Good: `// "All" leaves the filter unset rather than storing the word.`
- **Remove a comment that gives no reason** when you change the code around it, and keep the ones that do (AGENTS.md, Code).
- **Behavior copied from another package** names that package in the comment.
- **A doc comment on an exported component, prop, type, constant, or function is user documentation:** the website's props and exports tables show it, and the MCP server's docs fall back to it. Every one gets a doc comment, even where the name seems to say it, because a missing one shows as a dash. Write it for the app developer, as one or two sentences: what it's for, and what the name and type don't say, such as why a default was chosen or what a value requires. Story `argTypes` descriptions follow the same rule.

## Write registry descriptions

A `description` in `registry.json` says what the item is and what installing it does, for someone choosing an item to install. Its first sentence stands alone: the website uses it as the item's card line, and the MCP server lists it. Write it in the same plain language as a docs page.

## Write commits, PRs, and changesets

- **Commit messages and PR titles** use `type(scope): subject`, such as `fix(menu): keep focus on the trigger after escape`. The type is one of `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, or `revert` (`.github/workflows/pr-title.yml`). The subject is lowercase and imperative, 100 characters or fewer, with no trailing period, and says what changed, not how. Grouping and staging are in AGENTS.md, Workflow.
- **A PR body** fills in `.github/pull_request_template.md`, one or two sentences per section.
- **A changeset** is written for someone upgrading, and it ends up in the changelog. Say what changed for them and what to rename or do. Describe a fix by its symptom, not its cause. When and how to add one is in AGENTS.md, Workflow.

## Write AGENTS.md files and skills

The root `AGENTS.md` holds the rules, each package's `AGENTS.md` its commands and tests, and each skill in `.claude/skills/` one recurring job. When to update them is in AGENTS.md, Keeping this file true.

- **A skill points to AGENTS.md by section** ("AGENTS.md, Naming") instead of restating a rule. A contributor rule goes in `CONTRIBUTING.md` and an agent rule in AGENTS.md; when both need it, each says it in its reader's terms.
- **A skill's frontmatter** has `name`, matching its folder, and a `description` that says what it covers and when to use it, written in the third person ("How Adire UI writes stories… Use when…"). Agents choose a skill from its description alone.
- **A skill's body opens with who it's for and when to use it.** `SKILL.md` holds what's needed every time; a checklist or lookup list goes in a `references/` file, linked from `SKILL.md` and never from another reference.
- **Write for an agent that already knows the tools.** State what it can't work out from the code: decisions, paths, commands, and their reasons. Cut explanations of general practice.
- **Apply this skill's own rules** to every agent file: plain sentences, one term per concept, no counts that grow, and no words that expire.

## Before you finish

Check each as a yes or no:

- [ ] Every prop, default, command, path, and label is checked against the code, and anything unchecked is reported.
- [ ] On a component page, every prop and export has a doc comment and every `argTypes` entry a description that says what it's for.
- [ ] Oxford commas, no em dashes, no hard-wrapped lines, no padding words, and American spelling.
- [ ] Headings are sentence case and in order, and say what's under them.
- [ ] Every code block has a sentence before it and a language label, and every preview block builds.
- [ ] Every link resolves; on the website, check the page with `pnpm dev:site`.
- [ ] Nothing counts what grows, copies a command's output, or uses a word that expires.
- [ ] `pnpm exec prettier --write` has run on the files you changed.
