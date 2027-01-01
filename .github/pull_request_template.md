## What this changes

What the pull request does and why, in one or two sentences.

Closes #

## How it was tested

The stories and tests you added or changed, and anything you checked by hand in Storybook. For a visual change, add screenshots in light and dark mode.

## Breaking change

None, or the prop, token, file name, or install path that changes.

## Checklist

- [ ] `pnpm verify` passes
- [ ] The built files in `packages/registry/` (`r/`, `tokens/`, `src/css/themes/`) are rebuilt with `pnpm build` and committed
- [ ] A changeset is added with `pnpm changeset` if this changes the components, styles, themes, or manifests in `packages/registry/`, or `packages/cli/src/`
- [ ] Each changed component's stories are updated, with a test in a behavior story for what looking can't show
- [ ] Changes to `data-table`, `card-grid`, `pagination`, or `paging` are mirrored in their `-firebase` twins
- [ ] Styles use theme tokens only, with no raw values
- [ ] Every type an exported component, prop, or function uses is exported
- [ ] Nothing assumes a framework; Next.js, or any other, appears only as an example
- [ ] The docs page in `apps/site/content/docs/` is updated if the change affects something a user sets up or relies on
