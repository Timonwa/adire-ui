# ui-library

A shadcn-style component registry — components install into your app as source files you own and edit, not as a package you depend on.

Every component styles against a semantic token contract (`accent`, `bg`, `text`, `muted`, …), so each app keeps its own palette and the components just work.

## Quickstart

Point your app's `components.json` at the registry:

```jsonc
{
  "registries": {
    "@timonwa": "https://raw.githubusercontent.com/Timonwa/ui-library/main/r/{name}.json"
  }
}
```

Then install:

```bash
npx shadcn@latest add @timonwa/theme   # once per app — the token contract, override the values
npx shadcn@latest add @timonwa/button  # pulls cn automatically
```

Files land in your source tree (`components/ui/base/button.tsx`, `lib/utils/cn.ts`) and are yours from that moment — edit them to fit the project.

## What's inside

| Item | What it is |
| --- | --- |
| `theme` | The semantic CSS token contract (light + dark) every component styles against |
| `cn` | Class-name merge with Tailwind conflict resolution (clsx + tailwind-merge) |
| `button` | Polymorphic button — renders an anchor when `href` is set; variants, sizes, radius, loading, and a `buttonClasses()` escape hatch |

Components are organized in tiers — `base` (primitives) → `blocks` (composed) → `patterns` (full sections) → `layouts` (page shells) — and install into matching folders. More components are added tier by tier.

## Requirements

Tailwind CSS v4 and React. The registry ships no runtime package; per-component npm dependencies (like `clsx`) are installed by the CLI as needed.

## Contributing

This registry tracks my own component defaults, but issues and suggestions are welcome.

## License

[MIT](LICENSE)
