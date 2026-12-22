# @adire/typescript-config

The tsconfig presets every package in this workspace extends. It is private and never published.

| Preset        | For                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `base.json`   | Every preset: `strict`, `noUncheckedIndexedAccess`, `isolatedModules` and `skipLibCheck`                                    |
| `react.json`  | React code that compiles the registry's source: bundler resolution, `react-jsx`, and the `@/ui/…` and `@/lib/utils/…` paths |
| `nextjs.json` | A Next.js app: `react.json` plus the `next` plugin                                                                          |
| `node.json`   | Code that plain Node loads, such as the CLI: `NodeNext` and Node's types                                                    |

A package adds `"@adire/typescript-config": "workspace:*"` to its `devDependencies` and extends one preset in its `tsconfig.json`:

```json
{
  "extends": "@adire/typescript-config/react.json",
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```
