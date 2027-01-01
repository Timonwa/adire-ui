---
"adire-ui": minor
---

Add `adire-ui update`, which brings installed items to Adire UI's latest version and merges the new version into files you've edited. `adire-ui.json` now records a hash of each file Adire UI wrote, so `remove` works for an item Adire UI no longer ships, `update` deletes files an item no longer ships unless you edited them or your code still imports them, and `list` names leftover files. `add` only creates missing files. In a pnpm workspace, `add` installs packages the workspace's catalog versions as `catalog:`.
