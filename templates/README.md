# Parked template candidates

Layouts kept out of the registry until Adire decides how templates work.

A component earns its tier by owning behavior or semantics that are easy to get wrong, such as a focus trap or a live region. The files here only arrange other parts, a heading and a row of actions, so they're candidates for a future templates tier rather than components. [Issue #7](https://github.com/Timonwa/adire-ui/issues/7) records why CtaBanner moved here.

Nothing in this folder is installable, type-checked, tested or shown in Storybook: `registry.json`, `tsconfig.json`, Vitest and Storybook all read only `registry/`.

## What's here

| File                     | What it lays out                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `section-header.tsx`     | One section's heading, with an overline, a description, actions, a `headingLevel` from 1 to 6 and an optional rule below. |
| `page-header.tsx`        | The top of a page, built on `section-header.tsx`: breadcrumbs, an `h1`, a description, metadata and actions.              |
| `cta-banner.tsx`         | A band on a Card with a title, a description, optional media and actions, in a row or centered.                           |
| `cta-banner.stories.tsx` | CtaBanner's story.                                                                                                        |

## What to keep from CtaBanner

Two decisions in `cta-banner.tsx` are worth carrying into whatever replaces it:

- **The `basis-72` floor on the text column.** In the row layout, the text column has `flex-1 basis-72`. Without the basis, the copy shrinks to one word per line instead of the actions wrapping below it.
- **The size → type-scale map.** Each size, from `xs` to `3xl`, sets the title and description text together, from `text-sm` over `text-xs` up to `text-4xl` over `text-lg`. A banner built by hand has to work out each pair again.
