---
name: adire-workflow
description: Take an Adire change from branch to merge — branch, commit groups, pull request, CI and merging. Use when starting a piece of work, committing, or opening and merging a pull request.
---

# From branch to merge

1. **Branch** from an up-to-date `main`: `type/short-description` (`feat/data-table`, `refactor/naming`). Never push to `main`.
2. **Before committing**: `pnpm verify` passes, and `r/` / `tokens/` are rebuilt with `pnpm build`.
3. **Commit in groups**, Conventional Commits (`type(scope): subject`): a few commits, each one purpose (about three for a change across many files), never one per component; a component's file, story and registry entries stay together, and a file's changes never split across commits. Stage each group, show it, and commit only on the owner's yes.
4. **Open the pull request** with the template (`.github/pull_request_template.md`); its title is a Conventional Commit. Mark a breaking change.
5. **CI** runs `verify`, the Windows CLI job and the title check. The changeset check is off until launch — write no changesets before then.
6. **Merge** once CI passes and nothing more is coming to the branch, with a merge commit (`gh pr merge <n> --merge`), then branch the next work from the updated `main`.

Never name the owner's private or client projects in commits, PRs, code or docs — say "projects that test Adire".
