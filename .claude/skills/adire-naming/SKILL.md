---
name: adire-naming
description: Name something new in Adire, or rename something, by the agreed standard without leaving callers behind. Use when naming or renaming a prop, callback, type, token, data-slot, file or registry item.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Name or rename

The standard is in AGENTS.md under Naming.

**Name something new:**

1. Find the closest existing name for the same idea with `git grep -n` and follow its pattern: `onValueChange` for value callbacks, bare booleans, `*Label` for text, `is`, `has` or `can` for returned state.
2. For a token or utility class, check that it doesn't collide with one of Tailwind's names; that collision is why the gray ramp is `base`.
3. For a component, the `data-slot` is the export name in kebab-case and each part's slot is `<component>-<part>`, written out in full.

**Rename:**

1. Find every use with `git grep -n <name>` across `packages/registry`, `packages/cli`, `apps/storybook` and `docs`.
2. Change the declaration, its default, every read and every caller, and the stories: args, `argTypes`, descriptions and comments.
3. For an inverted boolean (`showX` to `hideX`), flip the default and the logic along with the name.
4. Make the same rename in the `-firebase` twin when the component has one.
5. Run `pnpm typecheck` to catch missed callers, then `pnpm build` and `pnpm verify`.
6. Update AGENTS.md, the docs and `packages/registry/firebase/README.md` wherever the old name appears.
7. A renamed prop, token or slot breaks apps that use it: add a changeset with a minor bump and say what to rename, with the `adire-workflow` skill.
