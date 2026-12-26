---
"adire-ui-registry": patch
---

The overlay helpers Popover, Tooltip and Menu share each have a doc comment saying what they're for, and `AnchoredPanelOptions` shows the default of each option, so your editor and the docs describe every one. The comments on `useAnchoredPanel`, `useDismiss`, `useEscapeKey` and `useReturnFocus` also name each argument the hook reads, and the comment on `getComposedTriggerClick` names both of its arguments. Run `npx adire-ui update overlay-shared` to get them. Nothing else changes.
