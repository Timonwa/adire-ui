---
"adire-ui": minor
---

When npm has a newer version of the CLI, a command asks once whether to use it. A yes updates the copy in your project if you have one, and runs the command with the new version. Your components don't change. It asks npm at most once a day, sends nothing about you or your app, and stays quiet in CI, with `--yes`, for the MCP server and under a coding agent. `--no-update-notice` or `NO_UPDATE_NOTIFIER=1` turns it off.
