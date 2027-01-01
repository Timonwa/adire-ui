---
"adire-ui": minor
"adire-ui-registry": minor
---

`npx adire-ui mcp` runs Adire UI's MCP server, so an AI coding tool can look up the components, each prop with its allowed values and default, the examples, and your theme's tokens. `npx adire-ui mcp add` connects Claude Code, Cursor or VS Code to it, in the tool's project file, and `init` offers to do it when it finishes. The registry now ships each item's props and stories in `r/docs/` for the server to read.
