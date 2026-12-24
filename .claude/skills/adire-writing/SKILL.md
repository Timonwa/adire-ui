---
name: adire-writing
description: How anything in Adire is written, from user docs in docs/, the READMEs, CONTRIBUTING and SECURITY to AGENTS.md, the project skills, code comments, story copy, default labels, changesets, commits and PRs. Covers where each rule goes, page shape, plain sentences, code samples, rewriting versus editing, docs that stay true and the machine-written tells to cut. Use before writing or updating any of them.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Write for Adire

AGENTS.md, Copy and Markdown, holds the house rules: American English, sentence case, the adire cloth world, no hard wrapping, no other libraries named, no private project names, docs that stay true. This skill is how to apply them. Check each item below as a yes or no before you finish.

## Know the reader, and write where they look

Each file has one reader. Put a rule or fact in the file its reader opens, once, and link to it from anywhere else.

| File                                       | Reader                                      | What goes in it                                                                                                       |
| ------------------------------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                | Someone deciding whether to use Adire       | What it does, requirements, a quickstart, links to `docs/`                                                            |
| `docs/`                                    | An app developer using Adire                | Tasks and explanations, starting at `docs/index.md`                                                                   |
| `packages/cli/README.md`                   | Someone running `npx adire`                 | Commands, options, what `init` detects and writes                                                                     |
| `packages/registry/firebase/README.md`     | An app developer paging by Firestore cursor | The twins only; the library's docs never mention Firebase                                                             |
| `CONTRIBUTING.md`                          | A person changing Adire                     | Setup, checks, workflow, and the review rules the tests can't catch                                                   |
| `SECURITY.md`                              | Someone reporting a vulnerability           | How to report privately and what happens next                                                                         |
| `AGENTS.md` files, `.claude/skills/`       | A coding agent                              | Rules (the root AGENTS.md), each package's commands (its own AGENTS.md) and the steps for one recurring job (a skill) |
| Story doc comments, `argTypes` description | Someone reading Storybook                   | What this story shows; what this prop does                                                                            |
| `registry.json` `description`              | Someone choosing an item to install         | What the item is and what installing it does                                                                          |
| Changesets, PR bodies                      | Someone upgrading, or the reviewer          | What changed from the user's side, and what to do about it                                                            |

- In `docs/`, "you" is the developer and "the reader" is the person using their app (`docs/getting-started.md`: "so a reader who prefers dark never sees a white flash").
- A skill points to AGENTS.md by section ("AGENTS.md, Naming") instead of restating it. A contributor rule goes in `CONTRIBUTING.md` and an agent rule in AGENTS.md; when both need it, each says it in its reader's terms.

## Write from scratch or update

- **Write from scratch:** a new file, or one you're replacing. Start from a blank page. Decide the reader, what they leave able to do, and what's out of scope (with a link to where it lives). Outline the headings, then write. Read the current file only for its facts, never for its shape or wording, so old drift doesn't carry over.
- **Update:** keep every fact that's still true and specific to the file, and correct whatever breaks these rules. Fix the order first, then the facts, then sentences, then consistency, then links. Don't polish a section that's about to move.
- **Either way, verify against the source.** Read every prop, default, command, flag, path and label from the code, `package.json`, `packages/cli/src/` or the tests, never from memory or an older page. Run the commands you document. Mark anything you couldn't check and say so in your report.
- Keep existing code comments unless they're wrong (AGENTS.md, Code).

## Shape a page

- **One need per page.** A page teaches, walks through a task, lists facts for lookup, or explains why. `docs/getting-started.md` walks through tasks; `docs/theming.md` mixes task sections with short explanations, each under its own heading. Move a stray part to the page it belongs on and link it; don't delete it.
- **Lead with what the reader needs.** The first sentence carries information: what the page gets them, or the answer. No "This page explains…".
- **Headings say what's under them.** A task heading starts with a bare verb ("Add your first component", "Connect your router"); a lookup or concept heading is a noun phrase ("Density", "Design tokens"). Keep headings on one page parallel, in sentence case, with no skipped levels and one H1.
- **A procedure is a numbered list**, introduced by a sentence. One action per step, the place before the action, and the result the reader should see. A one-step task is a sentence, not a list of one. Past about eight steps, split it under two headings.
- **A warning goes inside the step it applies to**, before the action, and says what to do.
- **A table gets a sentence before it.** Use a table for anything compared across the same columns (options, scripts), bullets for three or more parallel items, prose for an argument.
- **Bold** marks interface labels and run-in labels at the start of a bullet. `Code` marks every identifier, path, command, flag, prop and value, and nothing else.
- **No directional words.** Name the section or the table, not "above" or "below". Link text makes sense on its own; never "click here". Relative links between docs, checked to resolve.
- **End a guide with Next steps**: a short list of links, each saying what the reader finds there (`docs/getting-started.md`, Next steps). No summary and no congratulations.

## Write plain sentences

- Average 15 to 20 words; split anything over 25, or over 20 in a procedure step. Two "and"s usually means two sentences. Paragraphs run five sentences at most, one idea each.
- Active voice and present tense: "`init` adds the line", not "the line will be added".
- Instructions are imperatives: "Run `init` in your app's folder", not "You'll want to run…".
- Concrete over vague: name the file, the prop, the value. "Rows per page", not "some paging options".
- Define a term once and keep it. Adire's terms: an **item** is a registry entry, a **component** is what an item installs, a **theme** sets the look, a **mode** is light, dark or system, the **app** is the consumer's project.
- Cut minimizers and filler: simply, just, easy, obviously, basically, actually, of course, "note that".
- No marketing adjectives: powerful, seamless, robust, lightweight, modern, blazing, effortless, beautiful. Say what it does instead.

## Cut the machine-written tells

Read each sentence as if you were saying it to the reader. Reword anything a person wouldn't say. Look for:

- **Em dashes.** Use a comma, a colon or parentheses. New prose, comments, story copy and registry descriptions carry none.
- **Padding vocabulary:** delve, leverage, utilize, facilitate, foster, enhance, streamline, comprehensive, crucial, pivotal, furthermore, moreover.
- **Padding phrases:** "It's worth noting that", "At its core", "In today's…", "Whether you're a X, Y or Z", "It's not just X, it's also Y", "By doing X, you can Y", "In conclusion".
- **Structural tells:** every list exactly three items, every section the same length, a closing paragraph that restates the page, a closer that congratulates.
- **Hollow claims:** a sentence saying something is important instead of showing why, or a claim with no example, file or test behind it.

## Write code samples

Readers copy the sample before they read the paragraph, so it has to work as pasted.

- **Prose before every block:** one sentence saying what it does, usually ending in a colon. The page reads correctly with the blocks collapsed.
- **A whole-file sample starts with its path as a comment** and includes its imports, through the aliases `init` sets up:

  ```tsx
  // src/app/page.tsx
  import { Button } from "@/ui/base/button";
  ```

- **A one-line fragment** is fine when the sentence before it names the component and the point is one prop (`docs/components.md`, Change one instance with className).
- **Elide with a comment in the sample's language** (`{/* cards */}`), never `...` or invented calls.
- **Match the API exactly.** Every prop, type and default is read from the component file at the time of writing; a renamed prop means a docs search (AGENTS.md, Naming, and the `adire-naming` skill).
- **Framework-neutral:** one framework appears as an example with the general case or a second setup beside it (AGENTS.md, Code). `docs/getting-started.md`, Connect your router, shows Next.js and React Router.
- **Placeholders** are lowercase in angle brackets (`<component>-<part>`, `<path-to-adire-ui>`), followed by a sentence saying what to replace. Values in the cloth world (`/cloths`, "Browse the cloths").
- **Show what the reader sees, not a pasted terminal log.** Describe the result ("It lists every file it will create or change, and asks once"); never paste output with counts, versions or timings that change.
- Label every fence the same way: `bash`, `tsx`, `ts`, `css`, `json`, `text`.

## Keep it true

AGENTS.md, Copy and Markdown, lists the drift to avoid. In practice:

- Instead of counting components or themes, link to where they're listed (Storybook, `registry.json`) or say "every".
- Instead of repeating a command's output or a file's contents, name the command or file.
- State versions beside their source in contributor and agent files: "Node 24, the version in `.nvmrc`"; "pnpm, pinned in `package.json`'s `packageManager`". User docs state the minimum from `engines` ("Node.js 22 or later") and change in the same commit as it.
- Write what is. No roadmap, no "coming soon", no "currently", "for now" or "yet" about Adire itself.
- Installed components are the reader's own code. Never describe a part as fixed or unchangeable: editing the file always works, and a prop is only the shortcut for changing it per use.
- Change the docs in the same commit as the code they describe.

## Write comments, story copy and labels

- **Comments** say the reason the code can't show, in one line, up to three when it needs more, and five at most for something critical. Never restate the name, type or behavior, and no per-prop comments. Good: `// "All" leaves the filter unset rather than storing the word.` (`packages/registry/src/components/list-controls-shared.tsx`). Behavior copied from the owner's packages names its source in that one line (AGENTS.md, Code).
- **Story doc comments** say what the story shows in one sentence. `argTypes` descriptions are a short phrase starting with a verb or noun ("Renders an anchor instead of a button").
- **Story copy** comes from dyers, cloth, patterns and markets, never from an app that uses Adire: "Read how the indigo is made." (`packages/registry/src/components/announcement-banner.stories.tsx`).
- **Default labels** are sentence case, name the action and its object, and use the `…` character for work in progress: `clearLabel = "Clear search"`, `loadingLabel = "Loading rows…"`. Each is a `*Label` prop so apps can translate it (AGENTS.md, Naming).

## Write commits, PRs and changesets

The format is in AGENTS.md, Workflow, and the order in the `adire-workflow` skill. For the words:

- A subject says what changed, imperative and lowercase: `fix(menu): keep focus on the trigger after escape`.
- A PR body fills in `.github/pull_request_template.md` in one or two sentences per section.
- A changeset line is written for someone upgrading: what changed for them and what to rename or do. A fix is described by its symptom, not its cause.
