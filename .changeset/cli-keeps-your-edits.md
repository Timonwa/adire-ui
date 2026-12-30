---
"adire-ui": minor
---

The CLI no longer loses an edit you made:

- `init` keeps your changes to `adire-ui-mode.js`, and `list`, `diff` and `update` cover that file.
- `update <item> --overwrite` replaces only the items you name, not the ones they depend on.
- `add` no longer takes `--overwrite`. When your own file is in an item's place, it keeps yours, says the item wasn't installed and gives the command that replaces it.
- `remove --yes` stops without deleting anything when a file has your edits. Pass `--delete-edited` to delete them too.
- `add` and `update` ask before they change only `adire-ui.json`.
- `ADIRE_UI_REGISTRY` applies to one run and is never saved. `init --registry` saves a folder relative to `adire-ui.json`.
- `build` deletes only files its last build wrote, and refuses a folder that holds the manifest or a `package.json`.
