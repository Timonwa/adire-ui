---
"adire-ui": minor
---

`npx adire-ui init` sets up more by itself and says what's left:

- It lists CSS of yours that wins over the theme: variables, page colors or a font outside a layer, plain element rules, a second `dark` variant, and a dark-mode script of your own.
- `--stylesheet <path>` and `--ui-package <name>` answer its two questions where it can't ask, such as in CI.
- It stops on a React version below 19.2 and gives the command that updates it.
- It imports the stylesheet in an Astro app that never loads it, and says so in other apps.
- Tailwind CSS, its plugins and types go under `devDependencies`.
- The `ThemeModeScript` import goes before relative imports, in your file's own quotes and semicolons.
- An alias your app declares in both `package.json` and `tsconfig.json`, such as TanStack Start's `#/`, is the one it uses.
