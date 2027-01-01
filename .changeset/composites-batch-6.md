---
"adire-ui-registry": minor
---

AlertDialog, Modal, Drawer and Lightbox get their full pass.

- AlertDialog, Modal and Drawer report how they closed as a second argument to `onOpenChange`: `"close-button"`, `"backdrop"`, `"escape"`, AlertDialog's `"cancel"` or a bottom Drawer's `"swipe"`. Each exports its reason type, such as `ModalCloseReason`. They add `headingLevel`, `initialFocus` and `finalFocus`, and close through CloseButton.
- AlertDialog has `role="alertdialog"`, and announces `busyLabel` when it has no `children`.
- Modal adds `title`, a heading beside the close button that names the modal, and `fullScreen`.
- Drawer drops `width`, since `depth` sets its size, and `radius` rounds only the corners that face the page. Focus starts on its close button, and a bottom drawer closes with a swipe down on its header.
- Lightbox adds `fullscreen` and `download` buttons, `className` and `ref`, and a photo's `downloadSrc`. Download saves through a plain link and sends no request of its own.
