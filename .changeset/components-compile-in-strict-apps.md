---
"adire-ui-registry": patch
---

Menu, Popover, DataTable, Stepper, ThemeModeToggle and Tooltip compile in a new Vite app, whose build stops on an unused import or on `process` without Node.js's types. Menu and Popover also show their warning about a trigger that isn't an element, which never appeared in a Vite app.
