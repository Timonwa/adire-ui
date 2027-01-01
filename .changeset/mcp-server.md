---
"adire-ui": minor
"adire-ui-registry": minor
---

`npx adire-ui mcp` runs Adire UI's MCP server, so an AI coding tool can work with Adire UI for you. It looks up components by everyday words, each prop with its allowed values and default, the parts you can style, the examples, your theme's tokens, and the docs. It also sets Adire UI up, adds, updates, and removes components, and changes the theme, and shows you the plan before it changes anything. `npx adire-ui mcp add` connects Claude Code, Cursor, or VS Code to it, in the tool's project file, and `init` offers to do it when it finishes. The registry now ships each item's props, parts, and stories in `r/docs/` for the server to read.
