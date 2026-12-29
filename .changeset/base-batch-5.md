---
"adire-ui-registry": minor
---

Overlay, ProgressBar, Skeleton and Spinner gain the options apps ask for most.

- Overlay fades out when `open` turns false, then unmounts, and `contained` covers its nearest positioned parent in place of the viewport. `OVERLAY_OPACITIES` names its word set. It's now a client component.
- ProgressBar takes `min`, `showLabel`, `valueLabel` (the shown value and `aria-valuetext`), `striped` and `orientation="vertical"`.
- Skeleton wraps content: with `children`, it takes their exact shape while `loading`, then shows them. It takes `radius` and `animated`, and `SKELETON_SHAPES` names its shapes.
- Spinner takes `variant` (`ring`, `dots` or `bars`), `thickness`, `speed` and `size="text"`, and with `children` it stands in for them while `loading`. `SPINNER_TONES` and the other constants name its word sets.
