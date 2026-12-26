---
"adire-ui-registry": patch
---

The modal panel Dialog, Modal and Drawer share has a doc comment on each of its exports and props, with the default of each shared prop such as `width`, `radius` and `closeLabel`, and a comment above each `data-slot`, so your editor and the docs pages describe every one. The comment on `useModalDialog` names each argument it reads and when it calls `onClose`. Run `npx adire-ui update modal-shared` to get them. Nothing else changes.
