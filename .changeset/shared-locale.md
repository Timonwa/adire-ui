---
"adire-ui-registry": minor
---

Numbers follow a `locale`. ProgressBar, ProgressCircle, Slider, RangeSlider, DataTable and CardGrid take `locale`, which their default text writes numbers in, and the progress components write their percentage through `Intl`, so the sign sits where the language puts it. The list's result count picks its noun through `Intl.PluralRules`. `lib/number.ts` adds `roundNumberToDecimal`, `formatNumberAsPercent`, `formatCountWithNoun` and `parseStringToNumber`, which RangeSlider's field parser now uses, and caches its formatters. `getPagingLabels` and `getListLabels` build the default words in a locale.
