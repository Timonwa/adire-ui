# TanStack Start sample app

A TanStack Start app, which renders on the server. Its import alias is `#/`, set in `package.json` and not in `tsconfig.json`. It uses pnpm.

It tests that `npx adire-ui init`:

- finds the alias in `package.json`, so imports start with `#/ui/`
- sets dark mode with `ThemeModeScript` in `src/routes/__root.tsx`

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples tanstack-start
```

It works on a copy, so this folder never changes. It sets up Adire UI, adds every component, switches the theme, and builds the app.

## Run it yourself

Do this to see the app in your browser. The commands expect your clone to be in a folder called `adire-ui`; if yours has another name, use that name in the paths.

1. From the root of the Adire UI repo, build the CLI and the components:

   ```bash
   pnpm build
   ```

2. Copy the app to a folder beside the repo, and go into it:

   ```bash
   cp -R packages/cli/sample-apps/tanstack-start ../adire-ui-tanstack-start
   cd ../adire-ui-tanstack-start
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../adire-ui/packages/cli/dist/index.js init --registry ../adire-ui/packages/registry/r
   node ../adire-ui/packages/cli/dist/index.js add button
   ```

4. Replace everything in `src/routes/index.tsx` with:

   ```tsx
   import { createFileRoute } from "@tanstack/react-router";
   import { Button } from "#/ui/base/button";

   export const Route = createFileRoute("/")({ component: Home });

   function Home() {
     return <Button>Save the pattern</Button>;
   }
   ```

5. Start the app, and open the address it prints:

   ```bash
   pnpm exec vite
   ```

When you're done, delete the copy.
