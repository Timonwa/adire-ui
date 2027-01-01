# Adire UI's Storybook

Every Adire UI component, in every variant and state. It's live at [storybook.adire-ui.com](https://storybook.adire-ui.com/), and you run it on your computer to build or change a component. It also runs the components' browser tests.

## Run it

You need Node.js 22 or later. From the root of the repo:

```bash
corepack enable
pnpm install
pnpm storybook
```

Open `http://localhost:6006`. It updates as you save. The toolbar switches between light and dark, and between left-to-right and right-to-left.

The stories aren't in this folder. Each one sits beside its component in [`packages/registry/src/`](../../packages/registry/README.md). This folder holds Storybook's settings, its introduction and foundations pages, and the test setup.

Two sections are hidden until you ask for them:

```bash
ADIRE_UI_FIREBASE=1 pnpm storybook
ADIRE_UI_BRAND=1 pnpm storybook
```

The first shows the Firebase components, and the second shows Adire UI's logo.

## Run the tests

The tests use real browsers. Install them once:

```bash
pnpm --filter @adire-ui/storybook exec playwright install
```

Then test one component's stories:

```bash
cd apps/storybook
pnpm exec vitest run --project storybook ../../packages/registry/src/base/switch.stories.tsx
```

## Other commands

Run these from the root of the repo:

| Command                                                            | What it does                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `pnpm build-storybook`                                             | Builds Storybook to static files, which the next two commands read |
| `pnpm --filter @adire-ui/storybook gallery button`                 | Shows one component in every mode, on one page                     |
| `pnpm --filter @adire-ui/storybook screen-reader voiceover button` | Reads one component aloud with VoiceOver, on a Mac                 |
| `pnpm test:passes rtl`                                             | Runs every story's tests in one mode                               |

## Contributing

Read [CONTRIBUTING.md](../../CONTRIBUTING.md) before you open a pull request. [Write the stories](../../CONTRIBUTING.md#write-the-stories) and [Check accessibility](../../CONTRIBUTING.md#check-accessibility) cover this part.
