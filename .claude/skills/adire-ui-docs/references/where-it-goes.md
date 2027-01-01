# Where each piece of text goes

Each file has one reader. Put a fact in the file its reader opens, once, and link to it from anywhere else.

## Files and their readers

| File                                   | Reader                                      | What goes in it                                                                                                    |
| -------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `apps/site/content/docs/`              | An app developer using Adire UI             | Every user-facing page: get started, theming, theme modes, the CLI, guides, and one page per component and utility |
| `README.md`                            | Someone deciding whether to use Adire UI    | What it does, requirements, a quickstart, and links to the website                                                 |
| `packages/cli/README.md`               | Someone running `npx adire-ui`              | Commands, options, and what `init` detects and writes                                                              |
| `packages/registry/firebase/README.md` | An app developer paging by Firestore cursor | The Firebase twins only (AGENTS.md, Firebase twins says where else Firebase may appear)                            |
| `packages/typescript-config/README.md` | A package in this repo extending a preset   | Which preset to extend and what it sets                                                                            |
| `CONTRIBUTING.md`                      | A person changing Adire UI                  | Setup, checks, workflow, and the review rules the tests can't catch                                                |
| `SECURITY.md`                          | Someone reporting a vulnerability           | How to report privately and what happens next                                                                      |
| `FEATURES.md`                          | Anyone answering "what does Adire UI do?"   | What Adire UI does, in plain words                                                                                 |
| Root `AGENTS.md`                       | A coding agent                              | The rules: commands, structure, conventions, and hard limits                                                       |
| A package's or app's `AGENTS.md`       | A coding agent in that folder               | Its commands and tests, and what's specific to it                                                                  |
| `.claude/skills/<name>/`               | A coding agent doing one recurring job      | The steps and detail for that job, pointing to AGENTS.md for the rules                                             |
| `registry.json` `description`          | Someone choosing an item to install         | What the item is and what installing it does                                                                       |
| Changesets                             | Someone upgrading                           | What changed for them, and what to rename or do                                                                    |
| Commit messages, PR titles, and bodies | A reviewer, and anyone reading the history  | What changed and why, how it was tested, and any breaking change                                                   |
| Code comments                          | The next person editing the file            | The reason the code can't show                                                                                     |
| Doc comments on exported props, types  | An app developer reading the props table    | What it's for, and what the name and type don't say; every export and prop has one                                 |
| Story doc comments and `argTypes`      | Someone browsing Storybook, and AI tools    | What each story shows, and what each prop does (the `adire-ui-stories` skill has the rules)                        |

## Where text shows up

Some text is read in more places than the file it lives in. Write it for every place it appears.

| Text                                             | Where it shows up                                                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A docs page's `description` frontmatter          | Under the page title, on the page's card on its folder's overview (clamped to two lines), in the page's metadata (with backticks removed), and beside the page's link in `/llms.txt` |
| A docs page's body                               | The website, and its Markdown copy at `/markdown/<slug>.md`, which `/llms.txt` links for AI tools                                                                                    |
| A `registry.json` `description`                  | The MCP server's `list_components` and its search                                                                                                                                    |
| A doc comment on a component's prop              | The "What it's for" column of the website's `<PropsTable />`, and the MCP server's docs when the story has no `argTypes` description; a `@default` tag fills the Default column      |
| A doc comment on an exported name                | The website's `<TypesAndExports />`                                                                                                                                                  |
| A story's doc comment, an `argTypes` description | Storybook's docs page, and the MCP server's docs in `packages/registry/r/docs/`                                                                                                      |
| A changeset                                      | The package's `CHANGELOG.md`, its GitHub release and, from there, the website's changelog page                                                                                       |
| A PR title                                       | The merge commit's message on `main`                                                                                                                                                 |
