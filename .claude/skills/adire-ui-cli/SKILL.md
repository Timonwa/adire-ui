---
name: adire-ui-cli
description: Change and test Adire UI's CLI, npx adire-ui (packages/cli/, published to npm as adire-ui). Covers its commands (init, add, remove, update, theme, theme check, theme tokens, list, diff, doctor, mcp, mcp add, and build), how it detects and edits an app, how it picks the registry, and how to test a change in a real app. Use when changing any file in packages/cli/src/ or how the CLI reads or writes a project.
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Change the CLI

Use this skill when you change `npx adire-ui`: a command, a flag, what `init` detects or edits, how files install or update, the registry it reads, or the MCP server. The CLI lives in `packages/cli/`, written in TypeScript with no runtime dependencies. Each source file and what it does is listed in [references/file-map.md](references/file-map.md).

## Know how a command runs

Every command that writes follows the same path, so a change usually fits into one step of it:

1. `index.ts` parses the arguments and calls `run<Command>(options, io)`, which returns the exit code.
2. The command finds `adire-ui.json` (`findConfigRoot`) and picks the registry with `chooseRegistry`.
3. It plans every change without writing: `planInstall` for registry files, `PendingFiles` for edits to the app's own files, `configChange` for `adire-ui.json`.
4. `describePlan` lists the plan: Create, Change, Merge, Delete, and Keep, plus the npm packages to install.
5. It writes only after the user confirms or passes `--yes`, and writes nothing with `--dry-run`.
6. `applyWrites` and `applyDeletes` change the files, then the package manager installs dependencies.

The registry is chosen in this order: `--registry`, then `ADIRE_UI_REGISTRY`, then the `registry` field in `adire-ui.json`, then the newest `adire-ui-registry@x.y.z` tag on GitHub, looked up once per run. Before the first release there's no tag, so it reads `main` and says so. A registry is a URL or a folder holding a build of `r/`.

## Follow these rules

- **Add no runtime dependencies.** Use Node.js's built-ins, such as `parseArgs`, `readline`, and `fetch`, and write small parsers by hand when needed, as `readJsonc`, `readCatalogs`, and the MCP server do. Every dependency runs on each `npx adire-ui` and in every user's install. (AGENTS.md, Never).
- **Plan, show, then ask.** Collect every file change into the plan and show it with `describePlan` before writing anything. Confirm with `io.confirm`, skip the question with `--yes`, and return after showing it with `--dry-run`. Without a terminal and without `--yes`, stop with a message that says to run it again with `--yes`. A user sees every change before it happens.
- **Never overwrite a file the app changed.** `adire-ui.json` records a hash of each file as Adire UI wrote it (`hashContent`). `init` and `add` only create files, and list a differing file under Keep. `update` replaces a file that still matches its hash, merges an edited one with `mergeThreeWay`, and keeps it when the version it came from can't be read. Only `update --overwrite` replaces an edited file, and only for the items named. `remove --yes` stops when a file has edits, unless `--delete-edited` is passed. Every file the CLI writes whole, the mode script included, goes through `planInstall`, so its hash is recorded. The app owns these files, so losing an edit is the worst thing the CLI can do.
- **Give extras a command of their own.** Anything beyond setting up Adire UI, such as an AI tool's MCP config (`mcp add`), is never added without a yes, because these files belong to the user's tools, not to Adire UI. `init` asks about the MCP server once, after setup is done, naming the tools the project uses (`offerMcp`). With `--yes`, in CI, under a coding agent, or after a no, it only names the command.
- **Offer a newer CLI before the command runs.** `offerUpdate` asks once for each version. A yes updates the project's own copy when `package.json` lists one, then hands the same command to the new version through `npx`. It's only about the CLI: components change only through `update`.
- **Edit an app's file only when its shape leaves no doubt.** Find it by what it holds rather than the name its starter gives it, and edit configs through `config-object.ts`, which refuses a variable or a spread. Match the file's style: its quotes, indentation, and import order. When an edit would be a guess, add a step to the "Left for you to do" list that names the file and what to add (`manual` in `planSetup` and `planDarkMode`), or set `blocked` when nothing works without it. A wrong edit to a layout or a config breaks the user's app.
- **Point out what beats Adire UI; never edit it.** On a first setup, `findCssClashes` and `findModeClashes` add one step each to "Left for you to do", saying what to change, in which file and why. Report only what really wins over a theme or a component's classes, so the list stays worth reading.
- **Work in any React setup.** Branch on the detected `Framework` only where a framework really differs, and keep a general path for `unknown`. In messages, comments, and docs, name a framework only as one example beside the general case (AGENTS.md, Code).
- **Read the registry through `chooseRegistry`.** Pass it `options.registry`, the folder the command runs in, `io.log`, and `{ registry: config.registry, root }`; it reads `ADIRE_UI_REGISTRY` itself. A folder from the option or the variable is relative to where the command runs, and a saved one to `adire-ui.json`. Only `init --registry` saves a registry; the variable is for one run. Never hard-code a registry address in a command. The default must always be a published release, so a merge to `main` reaches users only when it's released.
- **Write forward slashes into files and output.** Build paths for disk with `node:path`, then convert what you write or print with `toPosix`, `posix.join`, or `toCssPath`. Compare file contents with line endings normalized, as `hashContent` does. Spawn package managers with `shell` on Windows, as `runInstall` does. CI runs the CLI's tests on Windows.
- **Say and ask everything through `Io`.** Never call `console` or `process.stdout` in a command, so tests can read output and answer questions. In `mcp`, stdout carries only protocol messages; anything else written there breaks the AI tool's connection.
- **Print enough context to understand and act, without padding.** Say what happened and, when it matters, what to do next. Give a reason or a tip where the reader needs it, and leave longer explanations to the docs pages.
- **Fail with a message that says what to do.** Throw the command's own error class (`AddError`, `InitError`, and the rest) or `RegistryError`, each a `UserError` (`errors.ts`). `run<Command>` catches `UserError`, logs the message, and returns 1, so a helper shared by several commands can throw its own. Write the message as the next step: "Adire UI isn't set up here yet. Run npx adire-ui init first."
- **Tell a missing item from a failed read.** Only `NotFoundError` means the registry has no such item. Any other `RegistryError` stops the command, because treating an outage as a dropped item could delete a file something still needs.
- **Keep the pure modules free of Node.js.** `preset.ts`, `colors.ts`, `oklch.ts`, `custom-theme.ts`, `contrast.ts`, and `design-tokens.ts` take no `node:` imports and no `Buffer`. The website's theme builder runs them in the browser, and the registry's token build imports `design-tokens.js`.
- **Treat installed paths as the registry's.** A file installs by its registry folder (`targetFor`), and imports are rewritten from `@/ui/` and `@/lib/` to the app's aliases (`rewriteImports`). Change both, and the registry's paths, together (AGENTS.md, Structure).

## Change a command

1. Make the change in the command's file, or in the shared step it belongs to (see Know how a command runs).
2. For a new command, add `src/<command>.ts` exporting `run<Command>(options, io)` and its error class, and add it to `COMMANDS` in `index.ts` with its summary, its options, and its `run`. The help and the argument checks come from that entry.
3. For a new flag, add it to `FLAGS` in `index.ts`, name it in the `flags` of each command that takes it, and pass it on in that command's `run`. A command stops on any option it doesn't list.
4. Write a test when a break would go unnoticed (see Test it automatically).
5. Update `packages/cli/README.md` and the command's page in `apps/site/content/docs/cli/` when a command, flag, prompt, or written file changes. Every command has a page of its own there, listed in that folder's `meta.json` and on its `index.mdx`; a new command gets its page in the same change. Update `FEATURES.md` when it describes the behavior.
6. Run `pnpm build` when the change affects the registry's build, and commit the rebuilt `r/`, `tokens/`, and `src/css/themes/` in `packages/registry/` (AGENTS.md, Workflow).
7. Add a changeset for `adire-ui` with `pnpm changeset` (AGENTS.md, Workflow).

## Change the MCP server

The server is how an AI tool uses the CLI without a terminal, so it has to work with no skill installed and from an old copy of the CLI.

- **Keep a tool to the command it runs.** A tool in `mcp-actions.ts` calls `run<Command>` and adds no logic of its own. When a command gains an option an AI tool needs, add it to the tool's `inputSchema`.
- **Change an app only through a plan.** The first call is a dry run that returns a plan and its id, and the second applies it only when the id still matches. Give a tool `isDestructive` when it can replace or delete a file, and `warn` when the plan has something the person must decide.
- **Write for the model.** A tool's `description` says what it does, when to call it, and what comes back. An error says what to do next. Name other tools by their names, not by CLI commands.
- **Read what changes live.** Components, themes, search words, and docs come from the registry or the website on each call, never from a list in the code.
- **Follow the newest protocol version.** Read the changelog at modelcontextprotocol.io when you change `mcp.ts` and before a release. Add a new version to the list it belongs to, and keep the older ones, because people's tools update at different times.
- **Update its docs with it:** the `mcp` page in `apps/site/content/docs/cli/`, the `mcp-server` and `ai-tools` pages in `apps/site/content/docs/get-started/`, `packages/cli/README.md`, `FEATURES.md`, and the scope table in `SECURITY.md`.

Test it in a real app outside this repo, in two ways:

1. **With the official MCP Inspector**, in each protocol mode (`legacy`, `auto`, and `modern`). Replace `<path-to-adire-ui>` with the path to your clone, and end with the method to call, such as `tools/list --strict`:

   ```bash
   npx @modelcontextprotocol/inspector --cli --protocol-era modern node <path-to-adire-ui>/packages/cli/dist/index.js mcp --registry <path-to-adire-ui>/packages/registry/r --method tools/list --strict
   ```

2. **With an AI tool**, asked in everyday words to set Adire UI up, build something, and fix a fault you made. Read which tools it called and what came back, then build and open the app.

## Test it automatically

The tests run in Node.js with Vitest, from `packages/cli/vitest.config.ts`. They run commands in-process against temporary folders, so they never touch the network or install packages.

Write one for what could harm an app unnoticed: a file overwritten, edited wrongly, or deleted, a command that writes something broken, or a value read wrongly. Don't test a message's wording, a refusal you'd see by running the command once, or what another test already covers. Add a case to an existing test before you write a new one.

- **A pure function** that can go wrong unnoticed gets a test in `<file>.test.ts` beside it, such as `setup.test.ts` for `addVitePlugin`.
- **A command** runs through `run<Command>(options, io)` with a fake `Io` that records logs and answers questions (`makeIo` in `init.test.ts`). Pass `interactive: false` to test the `--yes` message.
- **The project** is a temporary folder (`mkdtempSync`) holding only the files the case needs, such as a `package.json` and a layout, written inline.
- **The registry** is a small one built with `buildRegistry` in another temporary folder (`makeRegistry` in `init.test.ts`), passed as `registry`. Never read the network.
- **Installs** go through the `install` option on `init`, `add`, and `update`, which records the command instead of running it. `update` takes `releaseRegistry` to serve the merge base.
- **Back every behavior with a negative check**, such as an edited file that stays unchanged, so a broken plan can't pass (AGENTS.md, Stories and tests).
- **Sample apps:** `pnpm test:samples` runs the built CLI on a copy of each app in `packages/cli/sample-apps/`: `init`, `add --all`, `theme`, `theme check`, and `update`, then the app's own type check and build. Name apps to run only those (`pnpm test:samples vite`). CI runs one job per app on every pull request that affects the CLI or the registry. It installs packages, so it needs the network.

Run them from the repo root:

```bash
pnpm --filter adire-ui build
pnpm --filter adire-ui test
pnpm --filter adire-ui typecheck
```

## Test it in a real app

Run every change that affects what lands in an app against a fresh app before you open the pull request. Make the app outside this repo; inside it, pnpm treats the app as part of Adire UI's workspace.

1. Build the CLI and the registry from the repo root with `pnpm build`.
2. Serve the registry with `pnpm serve:registry`, and leave it running. It serves `packages/registry/r/` at `http://127.0.0.1:8765/r`.
3. In another folder, create an app with its framework's own scaffolder, such as `pnpm create vite adire-ui-test --template react-ts` for a Vite app. Install its dependencies.
4. Commit the fresh app with `git init`, `git add -A`, and `git commit -m starter`, so `git diff` later shows exactly what the CLI changed.
5. Preview the change from the app's folder: `node <path-to-adire-ui>/packages/cli/dist/index.js init --registry http://127.0.0.1:8765/r --dry-run`. Replace `<path-to-adire-ui>` with the path to your clone. `--registry` works on every system; `ADIRE_UI_REGISTRY` works too.
6. Run it again without `--dry-run`, answer the prompt, then `add` a component. `init` saves the registry in `adire-ui.json`, so later commands read it too.
7. Check `git diff`, then build and start the app and look at the component in light and dark mode.
8. For `update`, `diff`, and `list`, edit an installed file and run each command. `update` reads the merge base from a release tag on GitHub, so a local registry can't merge; test the merge itself in `update.test.ts`.

To skip the server, pass the folder instead: `--registry <path-to-adire-ui>/packages/registry/r`. The server tests the HTTP path users take.

Repeat the run in a second kind of app when you change detection or setup: a server-rendered one, such as React Router or Next.js, when the first was browser-only, and a monorepo with a shared UI package when you change the layout.
