---
name: adire-component
description: Add or change an Adire component — the file, its story, its registry entries, its Firebase twin when it has one, and the checks. Use when creating a component in registry/base or registry/components, or changing one's props, behavior or styling.
---

# Add or change a component

Rules live in AGENTS.md; this is the order to apply them in. General standards: `react`, `reusables`, `storybook`, `web-accessibility`, `tailwind`.

1. **Pick the tier.** One element → `registry/base/`. Built from other components → `registry/components/`. Shared internals used by two or more components → a `*-shared.tsx` file in `registry/components/`.
2. **Write the file** kebab-case (`search-input.tsx`), named per the `adire-naming` skill. Native `button` / `a` / `input` first, keyboard and screen reader before looks. Style only with theme tokens; write class names out in full, and put maps more than one component uses in `registry/lib/scales.ts`. No `"use client"` unless it needs hooks, context or browser APIs.
3. **Write the story beside it** (`search-input.stories.tsx`): `Default` first, variation stories above the Accessibility divider, `play` tests for behavior below it, a doc comment on every story.
4. **Add two entries to `registry.json`**: the component and `<name>-story`, copying an existing pair. List every `@adire/…` item it imports in `registryDependencies`, and nothing it doesn't — the registry tests fail either way.
5. **Firebase twin**: a change to `data-table`, `data-grid`, `pagination` or `paged-shared` (or their stories) is made to the `-firebase` twin in the same commit; see AGENTS.md, Data Store.
6. **Check**: `pnpm build` (rebuilds `r/`), then `pnpm verify`. Commit the rebuilt `r/` files with the change.
7. **Docs**: update `docs/` only if users set it up or rely on it.
