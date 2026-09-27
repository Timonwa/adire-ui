# Adire Firebase

Cursor-paged versions of Adire's Data Table, Data Grid and Pagination, for apps whose lists come from Firestore.

These aren't part of Adire UI. They live in their own registry, `@adire-firebase`, for the few projects that page data by Firestore cursor — so the data components are built once here, instead of being reworked in every new Firebase project.

A Firestore list can't know how many pages it has, only whether there's one before and after the current page. These versions page that way: Previous and Next, with no page numbers. Otherwise they look and behave like Adire's own.

## Use it in a project

Add the registry beside `@adire` in the project's `components.json`. Keep both: these components take their shared pieces, such as `cn`, `scales` and `checkbox`, from `@adire`.

```jsonc
// components.json
{
  "registries": {
    "@adire": {
      "url": "https://raw.githubusercontent.com/Timonwa/adire-ui/main/r/{name}.json",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" },
    },
    "@adire-firebase": {
      "url": "https://raw.githubusercontent.com/Timonwa/adire-ui/main/r/firebase/{name}.json",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" },
    },
  },
}
```

Then install what you need:

```bash
npx shadcn@latest add @adire-firebase/data-table
npx shadcn@latest add @adire-firebase/data-grid
npx shadcn@latest add @adire-firebase/pagination
```

Each one installs under its own name, beside Adire's components — `data-table-firebase.tsx`, `data-grid-firebase.tsx`, `pagination-firebase.tsx` — so import it by that name: `import { DataTable } from "@/components/ui/composite/data-table-firebase"`.

| Item                           | What it is                                                    |
| ------------------------------ | ------------------------------------------------------------- |
| `@adire-firebase/data-table`   | Data Table, paged by cursor                                   |
| `@adire-firebase/data-grid`    | Data Grid, paged by cursor                                    |
| `@adire-firebase/pagination`   | Pagination with Previous and Next only, reporting a direction |
| `@adire-firebase/paged-shared` | the paging both of the above run on; installed with them      |

Each has an optional story too, named with `-story`, such as `@adire-firebase/data-table-story`.

## Keep it in step with Adire

The source files live beside Adire's, in `registry/composite/`, with a `-firebase` suffix: `data-table-firebase.tsx`, `data-grid-firebase.tsx`, `pagination-firebase.tsx` and `paged-firebase-shared.tsx`. Their stories sit beside them.

- **Mirror every change.** A change to Adire's `data-table`, `data-grid`, `pagination` or `paged-shared` must be made to its Firebase version too, in the same change. They're separate copies on purpose, so nothing keeps them in step except you. Pagination is a rewrite rather than a copy, so mirror the behaviour, not the lines.
- **The manifest is [`registry.json`](registry.json)** in this folder. `pnpm build` builds it into `r/firebase/`, beside Adire's own `r/`.
- **Keep the `-firebase` file names.** The files import each other by them, and each installs under the same name, so every import still resolves in an app. The registry tests fail if an import, in a component or a story, names a file nothing installs.
- **Depend on `@adire/…` for anything shared, and never on Adire's own `data-table`, `data-grid`, `pagination` or `paged-shared`.** An app would get two tables or two pagers, with nothing to say which one it uses. The registry tests fail if that happens.
