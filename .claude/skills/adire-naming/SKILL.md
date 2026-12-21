---
name: adire-naming
description: Name or rename anything in Adire — props, callbacks, booleans, tokens, files, registry items — by the agreed standard, and rename without leaving callers behind. Use when naming something new or renaming an existing name.
---

# Name or rename

**The standard** is in AGENTS.md, Naming Conventions. The short version: value callbacks are `onValueChange` (native inputs keep `onChange`); boolean props are bare words (`disabled`, `loading`); a show/hide prop is named for the change from its default; returned state uses `is` / `has` / `can`; text props end in `Label`; ramps are `--color-<family>-<step>`, roles are plain words, tones run `-strong`, `-soft`, `-text`. The general standard is the `naming` skill.

**Before picking a token or class name**, check it doesn't collide with Tailwind's own: the gray ramp is `base`, not `neutral`, because a `--color-neutral-*` ramp would replace Tailwind's `neutral` palette in every app's classes.

**Renaming:**

1. Find every use: `git grep -n <name>` across `registry`, `cli`, `docs`, `.storybook`, `tests`, `registry-firebase`.
2. Change the declaration, the default, every read, every caller, and the stories (args, argTypes, descriptions, comments). For an inverted boolean (`showX` → `hideX`), flip the default and the logic too.
3. Mirror it in the Firebase twin when the component has one.
4. Let `pnpm typecheck` find the callers you missed, then `pnpm build` and `pnpm verify`.
5. Update AGENTS.md and the docs if the name appears there.
