# Adire UI's components

The source of every component, style, and theme in Adire UI. When someone runs `npx adire-ui add button`, this is where the button comes from.

This package isn't published to npm. The [CLI](../cli/README.md) copies files from it into an app. To use Adire UI in your app, start with the [docs](https://www.adire-ui.com/docs).

## Run it

You need Node.js 22 or later. The components have no app of their own, so you see them in Storybook. From the root of the repo:

```bash
corepack enable
pnpm install
pnpm storybook
```

Open `http://localhost:6006`, and change a component in `src/` to see it update.

To try your changes in a real app, build the package and serve it from your computer:

```bash
pnpm build
pnpm serve:registry
```

[Change the CLI](../../CONTRIBUTING.md#change-the-cli) says how to point an app at it.

## Find your way around

| Path              | What's in it                                                    |
| ----------------- | --------------------------------------------------------------- |
| `src/base/`       | Components that are a single element, such as a button          |
| `src/composites/` | Components put together from others, such as a dialog           |
| `src/lib/`        | Hooks and helpers the components share                          |
| `src/css/`        | Adire UI's stylesheets                                          |
| `styles/`         | The styles: corners, spacing, type, shadows, and motion         |
| `themes/`         | Each theme's colors and fonts                                   |
| `registry.json`   | The list of everything the CLI can add                          |
| `firebase/`       | [Versions of some components for Firestore](firebase/README.md) |
| `tests/`          | Checks on the whole package, such as a missing dependency       |

`r/`, `tokens/`, and `src/css/themes/` are written by `pnpm build`. Don't edit them by hand.

## Other commands

Run these from the root of the repo:

| Command                                     | What it does                                    |
| ------------------------------------------- | ----------------------------------------------- |
| `pnpm --filter adire-ui-registry test`      | Runs the checks in `tests/`                     |
| `pnpm --filter adire-ui-registry typecheck` | Checks the types                                |
| `pnpm check:theme`                          | Checks every theme's colors for enough contrast |

## Contributing

Read [CONTRIBUTING.md](../../CONTRIBUTING.md) before you open a pull request. [Add or change a component](../../CONTRIBUTING.md#add-or-change-a-component) and [Change a theme](../../CONTRIBUTING.md#change-a-theme) cover this package.
