# @adire-ui/typescript-config

The tsconfig presets every package in this workspace extends. It is private and never published.

| Preset          | For                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `base.json`     | Every preset: `strict`, `noUncheckedIndexedAccess`, `isolatedModules` and `skipLibCheck`           |
| `react.json`    | React code: bundler resolution and `react-jsx`                                                     |
| `registry.json` | The registry and Storybook: `react.json` plus the `@/ui/…` and `@/lib/utils/…` paths to its source |
| `nextjs.json`   | A Next.js app: `react.json` plus the `next` plugin                                                 |
| `node.json`     | Code that plain Node.js loads, such as the CLI: `NodeNext` and Node.js's types                     |

A package adds `"@adire-ui/typescript-config": "workspace:*"` to its `devDependencies` and extends one preset in its `tsconfig.json`:

```json
{
  "extends": "@adire-ui/typescript-config/registry.json",
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```
