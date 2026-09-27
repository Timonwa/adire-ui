## Description

What this PR does, in a sentence or two.

## Related issues

Closes #

## Type

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (a prop, token, file name or install target changes)
- [ ] Documentation
- [ ] Refactor
- [ ] Tests or tooling

## Changes

-
-

## Testing

How the change was verified — the stories and tests added or changed, and what was checked by hand in Storybook.

## Screenshots

For visual changes, before and after, in light and dark.

## Checklist

- [ ] `pnpm verify` passes
- [ ] Every changed component has its story updated, and a `play` test where there is behaviour
- [ ] `r/` and `tokens/` are rebuilt with `pnpm build` and committed
- [ ] Styles use theme tokens, never raw values
- [ ] Nothing assumes a framework — Next.js and others appear only as examples
- [ ] Every type a consumer needs is exported
- [ ] Docs are updated if the change touches something a user sets up or relies on
