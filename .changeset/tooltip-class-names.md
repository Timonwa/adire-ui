---
"adire-ui-registry": minor
---

Tooltip's `className` now styles the tip, and a new `wrapperClassName` styles the box around the control.

- **Rename:** a `className` that sized the box in a row, such as `flex-1`, is now `wrapperClassName`.
- **Slots:** the tip is `tooltip`, and the box around the control is `tooltip-trigger`.
- **Arrow:** it shows again instead of being cut off at the tip's edge, and takes the tip's own background color.
