---
name: adire-component
description: Add or change an Adire component with its story, registry entries, Firebase twin and checks. Use when creating a file in packages/registry/src/base or packages/registry/src/components, or changing a component's props, behavior or styling.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Add or change a component

AGENTS.md holds the rules (Structure, Code, Naming, Styling and themes, Stories and tests); this is the order to apply them. How the code, its accessibility, its stories and its copy are written is in the `adire-react`, `adire-accessibility`, `adire-stories` and `adire-writing` skills.

1. Pick the tier: a component that renders one element goes in `packages/registry/src/base/`, one built from others in `packages/registry/src/components/`. Internals shared by two or more components go in a `*-shared.tsx` file in `packages/registry/src/components/`.
2. Read a similar component and `packages/registry/src/lib/scales.ts`, and reuse their word sets and class maps.
3. Write the kebab-case file. Give the root and each part a `data-slot`, take a `ref`, export every type the props use, and style with theme tokens only. Add `"use client"` only where AGENTS.md allows it.
4. Write the story beside it. Add a `.test.ts` beside it when the component has logic outside rendering.
5. Add two items to `packages/registry/registry.json`, copying an existing pair: the component (`registry:ui`) and `<name>-story` (`registry:item`). List in `registryDependencies` every `@adire/…` item the file imports, and nothing else.
6. For `data-table`, `data-grid`, `pagination` or `paged-shared`, make the same change in the `-firebase` twin and its story.
7. Run `pnpm build`, then `pnpm verify`. For faster feedback while working, run `pnpm --filter @adire/storybook exec vitest run --project unit` or `pnpm --filter adire-ui test`.
8. Update `docs/components.md` when users set the component up differently or rely on what changed.
9. Add a changeset and commit with the `adire-workflow` skill, keeping the file, its story, its registry entries and the rebuilt `packages/registry/r/` files together.
