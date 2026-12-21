---
name: adire-agent-files
description: Keep AGENTS.md and the project skills in .claude/skills true as Adire changes. Use after a change that alters how the project is built, named, structured or released, or when an instruction turns out to be wrong.
---

# Keep the agent files true

**What goes where:** AGENTS.md holds the rules — what's true about the project and what must never happen. Skills hold procedures — the steps for a recurring job, pointing at AGENTS.md rather than repeating it. General standards stay in the house skills (`naming`, `storybook`, `web-accessibility`, …) and are linked, not copied. `CLAUDE.md` only imports AGENTS.md.

**When to update:** a change renames or moves something they name; adds or drops a command, script, folder or check; settles a decision an agent would otherwise reopen (record it with its reason, as with `light-dark()` and #9); or an instruction proved wrong in practice.

**How:**

1. Check every claim against the code before writing it — paths, commands, names. Remove what's no longer true rather than adding beside it.
2. Keep AGENTS.md under about 250 lines and each skill short; these get a full rewrite before launch.
3. Commit the update with the change that caused it, or as a `docs:` commit right after.
