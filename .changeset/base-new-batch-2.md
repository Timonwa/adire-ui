---
"adire-ui-registry": minor
---

New base components: CloseButton, SkipLink, Blockquote and DescriptionList.

- CloseButton is a ghost IconButton with an ✕, named "Close" unless you pass `label`, and takes `icon` and IconButton's props.
- SkipLink links to the main content, hidden until it has keyboard focus, with `href` defaulting to `#main`.
- Blockquote sets a quotation apart with a line at its start in a `tone`, and `attribution` puts who said it underneath in a `<figure>`.
- DescriptionList pairs terms and descriptions on a `<dl>`, from `items` or `DescriptionListItem` parts, stacked or `horizontal`, and `divided`.
