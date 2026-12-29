---
"adire-ui-registry": minor
---

Card, Breadcrumbs, ErrorState, LoadingState and EmptyState get their full pass.

- Card adds `raised`, an opaque surface for translucent themes, and `ghost` variants (`CARD_VARIANTS`), and `orientation="horizontal"` with the image at the start. `--card-pad` now follows the density, so images and divided footers line up in every style, and `CardDescription` takes a `<p>`'s props (`CardDescriptionProps`).
- Breadcrumbs' `scroll` mode opens at the current page with faded edges, and `onNavigate` lets you navigate in your own code. `BREADCRUMBS_OVERFLOWS` names its word set.
- ErrorState adds `retrying`, sizes its retry button with `size`, keeps your `children` beside the details and copies through CopyButton.
- LoadingState adds `loading`, `children` and `minDuration`, so it can stand in for content and stay on screen long enough to read. Its `children` are now the content it stands in for.
