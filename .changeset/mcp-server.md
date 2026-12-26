---
"adire-ui": minor
"adire-ui-registry": minor
---

`npx adire-ui mcp` runs Adire UI's MCP server, so an AI coding tool can look up the components, each prop with its allowed values and default, the examples, and your theme's tokens. `adire-ui init` adds it to `.mcp.json`, `.cursor/mcp.json` or `.vscode/mcp.json` for each of Claude Code, Cursor and VS Code the project already uses. The registry now ships each item's props and stories in `r/docs/` for the server to read.
