---
"adire-ui-registry": minor
---

Everything that opens or closes now reports it the same way, through `onOpenChange(open)`. Rename `onClose` to `onOpenChange` on AlertDialog, Modal, Drawer, Alert, Banner and `ModalPanel`; it's called with `false` on close, so pass your state's setter: `onOpenChange={setOpen}`. Lightbox takes `open` beside `index`, and closes through `onOpenChange`: replace `index={index} onClose={() => setIndex(undefined)}` with `open={index !== undefined} index={index} onOpenChange={() => setIndex(undefined)}`. `useModalDialog`'s `onClose` option keeps its name.
