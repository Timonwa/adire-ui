---
"adire-ui": patch
---

The contrast check's measuring code now lives in its own module with no Node.js imports, so the website's theme builder runs the same check as `npx adire-ui check contrast`.
