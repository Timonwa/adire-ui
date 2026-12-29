---
"adire-ui-registry": minor
---

Accordion, Alert, Banner and AvatarGroup get their full pass.

- Accordion adds a `surface` variant, `open`, `onOpenChange` and `disabled` on its panels, and a `chevron` slot, and exports `ACCORDION_VARIANTS` and `AccordionAxes`. A disabled panel ignores every press through a small client `AccordionTrigger`; accordions with no disabled panel still need no client JavaScript.
- Alert adds a `surface` variant (`ALERT_VARIANTS`) and closes through CloseButton. No alert scrolls into view on its own any more: pass `reveal` for one that should, and a danger alert with `reveal` still announces assertively.
- Alert, Toast and the state panels now render their words in server HTML, so a server-rendered message reads without JavaScript; a region new on the client still fills in after it appears, so screen readers announce it.
- Banner drops `backgroundImage` (set a background through `className`), renders its message in a `<div>`, adds `defaultOpen` and `dismissible` so it can close itself, and closes through CloseButton.
- AvatarGroup adds `total`, `showRemainingNames` and `allowedTones`, and a negative `maxVisible` shows no faces in place of hiding only the last.
