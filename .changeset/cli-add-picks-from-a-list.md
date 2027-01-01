---
"adire-ui": minor
---

`npx adire-ui add` with no names shows a checklist of the components you don't have yet, where Space picks one and A picks all. `add --all` adds every component.

- Items download side by side, so adding or updating many takes seconds.
- A name that doesn't exist gets the closest match, in `add`, `update` and `diff`: `There's no item called "buton". Did you mean button?`
- A style such as `style-bold` is refused, since a theme brings its own.
- It counts only what it added, and says what was already installed.
- `list`, `update` and `remove` stop when the registry can't be read. They used to report the item as gone, and `remove` could delete a file another item still needs.
