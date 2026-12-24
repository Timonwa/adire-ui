# Sources

The guidance behind the `adire-accessibility` skill. Read the source before you change a rule that cites it.

## Standard and patterns

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA Authoring Practices Guide (APG), patterns and keyboard interaction: https://www.w3.org/WAI/ARIA/apg/patterns/
- APG, developing a keyboard interface (roving `tabindex` and `aria-activedescendant`): https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- APG, select-only combobox: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/

## Platform features

- MDN, `<dialog>` and `closedby`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- MDN, `<details>` and its `name` attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
- MDN, Popover API: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
- MDN, `inert`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert
- MDN, ARIA live regions: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions
- MDN, `forced-colors` and system colors: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors
- Chrome for Developers, dialog and popover guidance: https://developer.chrome.com/blog/new-in-chrome-134

## Forms and errors

- Primer, forms (no live regions for field validation): https://primer.style/product/ui-patterns/forms/
- GOV.UK Design System, error message: https://design-system.service.gov.uk/components/error-message/
- Adrian Roselli, exposing field errors: https://adrianroselli.com/2023/04/exposing-field-errors.html

## Testing

- Storybook, accessibility testing: https://storybook.js.org/docs/writing-tests/accessibility-testing
- axe-core rule descriptions: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
- axe-core forced colors contrast issue: https://github.com/dequelabs/axe-core/issues/3978
- Guidepup virtual screen reader: https://www.guidepup.dev/docs/virtual
