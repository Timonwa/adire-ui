---
"adire-ui": minor
---

Each command has its own help (`npx adire-ui add --help`), and stops on an option or a name it doesn't take instead of ignoring it. Messages are shorter, and piping a command's output into one that stops reading, such as `head`, no longer crashes it.
