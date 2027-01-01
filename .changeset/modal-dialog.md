---
"adire-ui-registry": minor
---

The `modal-shared` item is renamed `modal-dialog`: import `useModalDialog`, `ModalPanel`, `isOnBackdrop` and `backdropClose` from `@/ui/composites/modal-dialog`. `useModalDialog` takes its options in an object: `useModalDialog(dialogRef, { open, onClose, initialFocus })`.
