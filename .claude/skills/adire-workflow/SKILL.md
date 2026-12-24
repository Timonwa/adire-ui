---
name: adire-workflow
description: Take an Adire change from a branch to a merged pull request, with its changeset. Use when starting work, adding a changeset, grouping and committing changes, or opening and merging a pull request.
---

# From branch to merge

AGENTS.md holds the rules under Workflow; this is the order.

1. Branch from an up-to-date `main` as `type/short-description` (`feat/data-table`).
2. Finish the change, run `pnpm build`, then `pnpm check:quick` and the tests for what you changed. Run `pnpm verify` for a change that reaches many components; CI runs it on every pull request.
3. When the change touches `packages/registry/` (`src/`, `styles/`, `themes/`, `registry.json` or `firebase/`, tests aside) or `packages/cli/src/`, run `pnpm changeset`. Pick `adire-ui`, `adire` or both; choose patch for a fix, minor for a feature, and major for a breaking change, or minor while the package is below 1.0. Write the note from the user's side: what changed and what to do. Use `pnpm changeset --empty` for an internal-only change.
4. Plan a few commits, each with one purpose. Keep each file whole in one commit, a component with its story and registry entries, and rebuilt `packages/registry/r/`, `tokens/` and `src/css/themes/` files with the change that caused them.
5. Run `git reset`, then confirm `git diff --cached --name-only` prints nothing.
6. Stage the first group, show its files and Conventional Commit message, and commit only after the owner says yes. Repeat for each group.
7. Push and open the pull request only when the owner asks. Give it a Conventional Commit title and fill in `.github/pull_request_template.md`, marking any breaking change.
8. Wait for CI: `verify`, the `passes` jobs, `cli-windows`, `changeset` and the title check. A flaky `passes` job can be rerun on its own.
9. Once CI passes and nothing more is coming to the branch, merge with `gh pr merge <n> --merge`. Branch the next piece of work from the updated `main`.
10. Release: once CI passes on the open "chore(release): version packages" pull request, merge it the same way. It tags `adire-ui@x.y.z` and publishes `adire`, and the CLI installs only from the newest tag, so merged work reaches apps only then.

In commits and pull requests, write "projects that test Adire" rather than naming the owner's projects.
