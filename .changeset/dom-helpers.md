---
"adire-ui-registry": minor
---

New `dom` item with the DOM helpers the components share: `joinIds`, `getNodeText`, `isRightToLeft`, `FOCUSABLE_SELECTOR`, `isFocusable` and `composeEventHandlers`. `getComposedTriggerClick` is removed from `overlay-shared`: use `composeEventHandlers` from `@/lib/utils/dom`, which takes the same two arguments. Tooltip now skips its own click when the trigger's `onClick` calls `preventDefault()`, as Popover and Menu do. The `number` item adds `formatCount` and `DEFAULT_LOCALE`.
