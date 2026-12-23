# @adire/typescript-config

The tsconfig presets every package in this workspace extends. It is private and never published.

| Preset          | For                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `base.json`     | Every preset: `strict`, `noUncheckedIndexedAccess`, `isolatedModules` and `skipLibCheck`           |
| `react.json`    | React code: bundler resolution and `react-jsx`                                                     |
| `registry.json` | The registry and Storybook: `react.json` plus the `@/ui/…` and `@/lib/utils/…` paths to its source |
| `nextjs.json`   | A Next.js app: `react.json` plus the `next` plugin                                                 |
| `node.json`     | Code that plain Node loads, such as the CLI: `NodeNext` and Node's types                           |

A package adds `"@adire/typescript-config": "workspace:*"` to its `devDependencies` and extends one preset in its `tsconfig.json`:

```json
{
  "extends": "@adire/typescript-config/registry.json",
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```
