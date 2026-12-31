---
"adire-ui-registry": patch
---

Image's fallback keeps a picture's shape when `aspect` isn't set. It takes the shape of `width` and `height`, or 16 by 9 without them, where before it shrank to the height of its own content.
