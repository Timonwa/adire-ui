---
"adire-ui-registry": minor
---

ExternalLink is removed and Link takes `external`: it opens the address in a new tab with `rel="noopener noreferrer"`, adds an arrow after the text and a note for screen readers, and renders a plain `<a>`. Replace `<ExternalLink>` with `<Link external variant="underline">` (Link's `variant` defaults to `plain`), `hideIcon` with `externalIcon={null}`, and `announceNewTab={false}` with `newTabLabel=""`. `newTabLabel` translates the note, which was fixed English before, and `externalIcon` takes your own mark in place of the arrow. The arrow's slot is `link-icon`.
