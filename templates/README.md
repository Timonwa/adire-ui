# Parked template candidates

These are not part of the registry. They are arrangements — a flex row and a heading level — not behaviour, so by the library's admission test they are templates rather than components:

> A component earns its place by encapsulating behaviour or semantics you would otherwise get wrong. Pure arrangement is a template.

They stay here until the component tiers are finished and the template model is decided. Nothing here is installable, tested, or documented yet.

| File                 | What it was                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `section-header.tsx` | Heading, description, overline and actions for one section, with `headingLevel`                                                                                                                                    |
| `page-header.tsx`    | The same at page scale: breadcrumbs slot, `h1`, metadata, actions                                                                                                                                                  |
| `cta-banner.tsx`     | A Card section with a title, description, media and actions; keep its `basis-72` floor on the text column (without it the copy crushes to one word per line) and its size → type-scale map. Its story is beside it |
