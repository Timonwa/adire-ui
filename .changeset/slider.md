---
"adire-ui-registry": minor
---

Add `Slider`, one value on a track that fills up to the thumb, such as a volume, a radius or an opacity. It's a native range, so the keys, form submission and what a screen reader says come from the browser, and it takes the same `label`, `min`, `max`, `step`, `size`, `tone`, `disabled`, `name` and `formatValue` as `RangeSlider`, with `value` and `onValueChange` or `defaultValue`. `RangeSlider` now reads its track and thumb sizes from the same `SLIDER_SIZES` in `scales`, and a plain range reads its sizes and colors from `--slider-*` variables, with its look unchanged.
