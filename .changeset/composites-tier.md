---
"adire-ui-registry": minor
"adire-ui": minor
---

The second tier is renamed from components to composites, since everything Adire UI ships is a component. Composites install into `<ui>/composites/` instead of `<ui>/components/`, and import from `@/ui/composites/<name>`: move your `components` folder in your `ui` folder to `composites` and update the imports. In a workspace UI package, the package's `./components/*` export becomes `./composites/*`. The MCP server's `list_components` reports the tier as `composites`.
