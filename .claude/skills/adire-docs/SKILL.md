---
name: adire-docs
description: How Adire's documentation is written, for maintainers, contributors and coding agents. Covers the website's docs pages in apps/site/content/docs/, the READMEs, CONTRIBUTING, SECURITY, AGENTS.md and the project skills, code comments, registry descriptions, changesets, commits and PRs. Use before writing or updating any of them. Not for marketing copy such as the landing page.
---

# Write Adire's documentation

For anyone writing Adire's documentation: maintainers, contributors and coding agents. It covers technical writing only; marketing copy, such as the website's landing page, is out of scope. Check each item below as a yes or no before you finish.

## The house rules

- **American English:** color, gray, behavior, center.
- **Sentence case** for every heading, title, table header and label.
- **Never hard-wrap prose** in Markdown or MDX: one physical line per paragraph or list item.
- **Describe Adire by what it does**, as `FEATURES.md` does. Don't compare it with other component libraries. Name any tool the reader uses, such as a router, an icon set or a React API.
- **Sample values come from adire**, the Yoruba indigo-dyed cloth the library is named after: dyers, cloths, patterns, markets, in everyday words ("Save the pattern", "Ada's dye works"). This applies to values in code examples only; explanations use plain technical terms.
- **Docs stay true:** see Keep it true.

## Know the reader, and write where they look

Each file has one reader. Put a fact in the file its reader opens, once, and link to it from anywhere else.

| File                                   | Reader                                      | What goes in it                                                                                                       |
| -------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `apps/site/content/docs/`              | An app developer using Adire                | Every user-facing page: get started, theming, the CLI, guides, and one page per component and utility                 |
| `README.md`                            | Someone deciding whether to use Adire       | What it does, requirements, a quickstart, links to the website                                                        |
| `packages/cli/README.md`               | Someone running `npx adire`                 | Commands, options, what `init` detects and writes                                                                     |
| `packages/registry/firebase/README.md` | An app developer paging by Firestore cursor | The twins only; the library's docs never mention Firebase                                                             |
| `CONTRIBUTING.md`                      | A person changing Adire                     | Setup, checks, workflow, and the review rules the tests can't catch                                                   |
| `SECURITY.md`                          | Someone reporting a vulnerability           | How to report privately and what happens next                                                                         |
| `AGENTS.md` files, `.claude/skills/`   | A coding agent                              | Rules (the root AGENTS.md), each package's commands (its own AGENTS.md) and the steps for one recurring job (a skill) |
| `registry.json` `description`          | Someone choosing an item to install         | What the item is and what installing it does                                                                          |
| Changesets, PR bodies                  | Someone upgrading, or the reviewer          | What changed from the user's side, and what to do about it                                                            |

- In the docs, "you" is the developer and "the reader" is the person using their app.
- A skill points to AGENTS.md by section ("AGENTS.md, Naming") instead of restating it. A contributor rule goes in `CONTRIBUTING.md` and an agent rule in AGENTS.md; when both need it, each says it in its reader's terms.

## Use Adire's terms

Define a term once and keep it. These are Adire's:

- **Tiers:** base, component, block and template, each built from the one before it.
  - **Base:** renders one element, such as a button or an input, in `src/base/`.
  - **Component:** built from base, such as a dialog or a data table, in `src/components/`.
  - **Block:** a page section built from components.
  - **Template:** a whole page layout built from blocks.
- **Item:** an entry in the registry, which `adire add` installs.
- **Style:** corners, spacing, type sizes, depth and motion, one file in `packages/registry/styles/` (Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp, Calm).
- **Theme:** a style plus colors and fonts, one CSS file the app owns.
- **Role:** a color variable named for its use, such as `--accent`, `--bg` or `--on-accent`.
- **Mode:** light, dark or system, each with a high-contrast variant.
- **App:** the project that installs Adire.

## Write from scratch or update

- **Take every fact from the code:** the component file, its stories and tests, `registry.json`, `package.json`, `packages/cli/src/`. Read every prop, default, command, flag, path and label there, never from memory or from an existing page. Run the commands you document. Mark anything you couldn't check and say so in your report.
- **Write from scratch:** a new file, or one you're replacing. Decide the reader, what they leave able to do, and what's out of scope (with a link to where it lives). Outline the headings, then write. An existing page is context at most, never a source of facts, shape or wording.
- **Update:** keep what's still true and specific to the file, and correct the rest. Fix the order first, then the facts, then sentences, then consistency, then links.
- Keep existing code comments unless they're wrong (AGENTS.md, Code).

## Write a component page

Research before writing: the component file, its stories and play tests, its `registry.json` entry, the components and helpers it imports, and the scales and tokens it reads. Take every fact from them, not from another page.

- **Outline:** frontmatter `title` and a one-line `description`; one preview of the default use; Install (`<Install />`); Usage, an import block then a usage block; When to use it, against its neighbors; Examples; Accessibility (what it handles, your part, a Keyboard table); Styling (`className`, the `data-slot` in `overrides.css`, a Tokens it reads table); Props (`<PropsTable />`); Types and exports (`<TypesAndExports />`); Related (`<Cards>`). The layout adds the Source and Storybook links.
- **Examples:** each is a `tsx preview` block, a whole file with `@/ui/…` imports and an `export default` component; the code shown is the code that runs. One task heading per idea ("Add an icon", not "start"), with the prose naming the prop. A size or variant ladder goes side by side in one preview. Handlers, `className`, `ref` and small booleans stay in the props table. An exported helper gets its own example. End with a right-to-left example. Simple components take about 6 to 10 examples, large ones 12 to 18.
- **Only this component:** import another only when this one can't work without it. Layout wrappers are fine; one that should span the width says `w-full`.
- **Sample data** reads fine as plain text (a name, a category, a number), with invented names, never real people. Links in examples point at `#`.
- **Verify every prop, default and behavior** in the component file; never describe behavior it doesn't have.

## Shape a page

- **One need per page.** A page teaches, walks through a task, lists facts for lookup, or explains why. A component page is reference with task-shaped examples; a guide walks through one task. Move a stray part to the page it belongs on and link it; don't delete it.
- **Lead with what the reader needs.** The first sentence carries information: what the page gets them, or the answer. No "This page explains…".
- **Headings say what's under them.** A task heading starts with a bare verb ("Add your first component", "Connect your router"); a lookup or concept heading is a noun phrase ("Density", "Design tokens"). Keep headings on one page parallel, with no skipped levels and one H1.
- **A procedure is a numbered list**, introduced by a sentence. One action per step, the place before the action, and the result the reader should see. A one-step task is a sentence, not a list of one. Past about eight steps, split it under two headings.
- **A warning goes inside the step it applies to**, before the action, and says what to do.
- **A table gets a sentence before it.** Use a table for anything compared across the same columns (options, props), bullets for three or more parallel items, prose for an argument.
- **Bold** marks interface labels and run-in labels at the start of a bullet. `Code` marks every identifier, path, command, flag, prop and value, and nothing else.
- **No directional words.** Name the section or the table, not "above" or "below". Link text makes sense on its own; never "click here".
- **End a guide with Next steps**: a short list of links, each saying what the reader finds there. A component page ends with Related cards instead. No summary and no congratulations.

## Write plain sentences

- **Talk to a developer in a developer's terms.** Name the prop, the element, the type and what the code does: "Pass the label as `children`", never "Give it the words that say what it does". No figures of speech in an explanation.
- Average 15 to 20 words; split anything over 25, or over 20 in a procedure step. Two "and"s usually means two sentences. Paragraphs run five sentences at most, one idea each.
- Active voice and present tense: "`init` adds the line", not "the line will be added".
- Instructions are imperatives: "Run `init` in your app's folder", not "You'll want to run…".
- Concrete over vague: name the file, the prop, the value. "Rows per page", not "some paging options".
- Cut minimizers and filler: simply, just, easy, obviously, basically, actually, of course, "note that".
- No marketing adjectives: powerful, seamless, robust, lightweight, modern, blazing, effortless, beautiful. Say what it does instead.

## Cut the machine-written tells

Read each sentence as if you were saying it to the reader. Reword anything a person wouldn't say. Look for:

- **Em dashes.** Use a comma, a colon or parentheses.
- **Padding vocabulary:** delve, leverage, utilize, facilitate, foster, enhance, streamline, comprehensive, crucial, pivotal, furthermore, moreover.
- **Padding phrases:** "It's worth noting that", "At its core", "Whether you're a X, Y or Z", "It's not just X, it's also Y", "In conclusion".
- **Structural tells:** every list exactly three items, every section the same length, a closing paragraph that restates the page.
- **Hollow claims:** a sentence saying something is important instead of showing why, or a claim with no example, file or test behind it.

## Write code samples

Readers copy the sample before they read the paragraph, so it has to work as pasted.

- **Prose before every block:** one sentence saying what it does, usually ending in a colon. The page reads correctly with the blocks collapsed.
- **A whole-file sample starts with its path as a comment** and includes its imports, through the aliases `init` sets up (`import { Button } from "@/ui/base/button";`).
- **A one-line fragment** is fine when the sentence before it names the component and the point is one prop.
- **Elide with a comment in the sample's language** (`{/* cards */}`), never `...` or invented calls.
- **Match the API exactly.** Every prop, type and default is read from the source at the time of writing.
- **Framework-neutral:** one framework appears as an example beside the general case or a second setup (AGENTS.md, Code).
- **Placeholders** are lowercase in angle brackets (`<component>-<part>`), followed by a sentence saying what to replace.
- **Show what the reader sees, not a pasted terminal log.** Describe the result; never paste output with counts, versions or timings that change.
- Label every fence: `bash`, `tsx`, `ts`, `css`, `json`, `text`.

## Keep it true

- No counts of things that grow: link to where they're listed, or say "every".
- No copy of a command's output or a file's contents: name the command or file.
- No words that expire about Adire itself: "currently", "for now", "yet", "coming soon", roadmap items.
- User docs state requirements as the minimum from `engines` ("Node.js 22 or later"); contributor and agent files name the version's source ("the version in `.nvmrc`").
- Installed components are the app's own code. Never describe a part as fixed: editing the file always works, and a prop is the shortcut for changing it per use.
- Change the docs in the same commit as the code they describe.

## Write code comments

- Say the reason the code can't show, in one line, up to three when it needs more, and five at most for something critical. Never restate the name, type or behavior, and no per-prop comments. Good: `// "All" leaves the filter unset rather than storing the word.` (`packages/registry/src/components/list-controls-shared.tsx`). Behavior copied from another package names that package in the comment.

## Write commits, PRs and changesets

A commit message and a PR title use the form `type(scope): subject`, such as `fix(menu): keep focus on the trigger after escape`: a lowercase imperative subject of 100 characters or fewer, with no trailing period.

- The subject says what changed, not how.
- A PR body fills in `.github/pull_request_template.md`, in one or two sentences per section.
- A changeset line is written for someone upgrading: what changed for them, and what to rename or do. Describe a fix by its symptom, not its cause.
