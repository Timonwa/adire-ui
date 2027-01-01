# Monorepo sample app

An npm workspace with two parts that matter here: a Next.js app in `apps/web/`, and a UI package in `packages/ui/` that apps share.

It tests that `npx adire-ui init`:

- puts the components and the theme in `packages/ui/`, so every app can use them
- sets dark mode in the app, in `apps/web/app/layout.tsx`

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples monorepo
```

It works on a copy, so this folder never changes. It sets up Adire UI, adds every component, switches the theme, and builds the app.

## Run it yourself

Do this to see the app in your browser. The commands expect your clone to be in a folder called `adire-ui`; if yours has another name, use that name in the paths.

1. From the root of the Adire UI repo, build the CLI and the components:

   ```bash
   pnpm build
   ```

2. Copy the app to a folder beside the repo, and go into it. Install its packages, then go to the app:

   ```bash
   cp -R packages/cli/sample-apps/monorepo ../adire-ui-monorepo
   cd ../adire-ui-monorepo
   npm install
   cd apps/web
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../../../adire-ui/packages/cli/dist/index.js init --registry ../../../adire-ui/packages/registry/r
   node ../../../adire-ui/packages/cli/dist/index.js add button
   ```

4. Replace everything in `apps/web/app/page.tsx` with:

   ```tsx
   import { Button } from "@workspace/ui/base/button";

   export default function Home() {
     return <Button>Save the pattern</Button>;
   }
   ```

5. Start the app, and open the address it prints:

   ```bash
   npx next dev
   ```

When you're done, delete the copy.
