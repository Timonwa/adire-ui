---
"adire-ui-registry": minor
---

New components: ChoiceCard, Rating, Stat and TableOfContents.

- ChoiceCard is a card the reader chooses as a whole, with a title, a line under it and an icon, around a native checkbox or radio, and renders on the server.
- Rating is a row of stars on native radios, with `clearable`, a hover preview and a `readOnly` mode that shows a rating, fractions included, named in words.
- Stat is one figure with its label and how much it moved, in a description list, with the direction written as a word and `inverted` for figures that should go down.
- TableOfContents lists a page's headings as links in a named landmark, nested by `level`, and marks the one the reader has scrolled to with `aria-current`.
