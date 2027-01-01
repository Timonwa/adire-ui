# AGENTS.md: Storybook

This app, `@adire-ui/storybook`, shows every story at [storybook.adire-ui.com](https://storybook.adire-ui.com/) and runs the registry's browser tests. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md), and the `adire-ui-stories` skill covers writing stories and tests.

Run these from the repo root:

```bash
pnpm storybook                                              # every story at localhost:6006
pnpm build-storybook                                        # the static build in storybook-static/
pnpm test:passes rtl                                        # the stories in the passes named
pnpm test:coverage                                          # every project once, with coverage thresholds
pnpm --filter @adire-ui/storybook gallery button                   # screenshots of one component, to check by eye
pnpm --filter @adire-ui/storybook screen-reader voiceover button   # real VoiceOver through one component
```

- `gallery` and `screen-reader` read `storybook-static/`, so run `pnpm build-storybook` first. `screen-reader` also needs `npx @guidepup/setup` once per machine.
- `ADIRE_UI_PASS` picks the pass that one Vitest project runs in. Don't add a project per pass: Storybook's Run tests button fails with two Storybook projects.
- A new pass goes in `.storybook/passes.ts` and in the `passes` matrix in `.github/workflows/ci.yml`. A test compares them.
- A new `@/lib/utils/<file>` needs an entry in `.storybook/main.ts`, in `vitest.config.ts`, and in `packages/typescript-config/registry.json`.
- A story's Show code panel comes from `packages/registry/r/docs/`, so run `pnpm build` after changing a story to see its new code.
- The Firebase twins' stories and the Brand section run as tests but are hidden in Storybook. `ADIRE_UI_FIREBASE=1 pnpm storybook` and `ADIRE_UI_BRAND=1 pnpm storybook` show them.
- The published Storybook leaves out the behavior stories and the testing tools, because people visit it to choose a component. `.storybook/manager.ts` and `main.ts` set that; `pnpm storybook` keeps them.
- Vercel skips a build when a commit touches none of the paths in `ignoreCommand` in `vercel.json`. When this app starts reading another folder, add it there.
