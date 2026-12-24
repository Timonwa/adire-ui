---
name: adire-agent-files
description: Keep AGENTS.md and the project skills in .claude/skills true as Adire changes. Use after a change to how Adire is built, named, structured, tested or released, or when an instruction proves wrong.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Keep the agent files true

AGENTS.md holds the rules: commands, structure, conventions, recorded decisions and hard limits. Each skill in `.claude/skills/` holds the steps for one recurring job and points to AGENTS.md rather than repeating it. `CLAUDE.md` holds only `@AGENTS.md`.

**Update them when a change:**

- renames or moves a file, folder, command, script or check they name;
- adds or removes a command, script, folder, test or CI job;
- settles a decision an agent would otherwise reopen, such as `light-dark()` in #9;
- proves an instruction wrong in practice.

**Steps:**

1. Follow AGENTS.md's Copy and Markdown rules.
2. Check each claim against the code, `package.json`, the tests or the workflows before writing it.
3. Replace a rule that no longer holds; don't add a new one beside it.
4. Record a decision in one line, with its reason and its issue or date.
5. Keep AGENTS.md under 200 lines and each skill to one job of about 15 to 25 lines.
6. Give a new skill in `.claude/skills/` the `metadata: internal: "true"` frontmatter the others have, so `npx skills` never offers it to apps; `registry.test.ts` checks it. The skill apps install is `packages/registry/skills/adire/`, and changes to how apps use Adire go there.
7. Commit the update with the change that caused it, or as a `docs:` commit right after it.
