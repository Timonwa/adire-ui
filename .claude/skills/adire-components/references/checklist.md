# Add or change a component

The steps, in order, for adding a component to `packages/registry/src/` or changing one. The rules behind each step are in [SKILL.md](../SKILL.md); accessibility is the `adire-accessibility` skill's, the story the `adire-stories` skill's and the docs page the `adire-docs` skill's.

1. **Pick the tier and the file.** One element goes in `packages/registry/src/base/`, a component built from base in `packages/registry/src/components/`. Internals two or more components share go in a `*-shared.tsx` file in `components/`; a pure helper, or a hook a base file needs, goes in `src/lib/`.
2. **Search for what exists.** Read a similar component and `packages/registry/src/lib/scales.ts`, and reuse their word sets, class maps and shared hooks (`overlay-shared.tsx`, `modal-shared.tsx`, `busy-shared.tsx`, `lib/refs.ts`).
3. **Write the kebab-case file.** Extend the element's props and take `ref`, merge `className` last through `cn()`, name the root and each part with a `data-slot`, export every type the props use and style with theme tokens only. Add `"use client"` only for a hook, context, a browser API or an always-rendered event handler.
4. **Name every word set.** Each prop that takes a set of words gets an exported `UPPER_SNAKE_CASE` constant and a type derived from it, or reuses one from `scales.ts`.
5. **Write the story beside it**, and a `.test.ts` beside it only when the component has logic outside rendering. Add its screen-reader test in `apps/storybook/tests/screen-reader/`.
6. **Add two items to `packages/registry/registry.json`,** copying an existing pair: the component (`registry:ui`) and `<name>-story` (`registry:item`). List in `registryDependencies` every `@adire/…` item the file imports, and nothing else; `registry.test.ts` fails on a missing or extra one. List any npm package the file imports in `dependencies`.
7. **For a new file in `src/lib/`,** add its `@/lib/utils/<name>` path to `packages/typescript-config/registry.json`.
8. **For `data-table`, `data-grid`, `pagination` or `paged-shared`,** make the same change in the `-firebase` twin and its story, and its item in `packages/registry/firebase/registry.json`. Update `packages/registry/firebase/README.md` when users would notice the change.
9. **Run the fast checks while you work:** `pnpm --filter adire-ui test` for slots, exported types, word sets, the React Compiler, compiled classes and the manifest, and `pnpm typecheck`.
10. **Run `pnpm build`, then `pnpm verify`.**
11. **Write or update the docs page,** `apps/site/content/docs/<base|components>/<name>.mdx`, with the `adire-docs` skill, and `FEATURES.md` when the change adds a feature it describes.
12. **Add a changeset** (`pnpm changeset`) and commit as AGENTS.md, Workflow says: the file, its story, its registry entries and the rebuilt `packages/registry/r/` files together.
