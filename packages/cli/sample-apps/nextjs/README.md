# Next.js sample app

A Next.js app with the App Router, so its pages render on the server. It uses pnpm.

It tests that `npx adire-ui init`:

- adds Adire UI's stylesheet to `src/app/globals.css`
- sets dark mode with `ThemeModeScript` in `src/app/layout.tsx`

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples nextjs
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
   cp -R packages/cli/sample-apps/nextjs ../adire-ui-nextjs
   cd ../adire-ui-nextjs
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../adire-ui/packages/cli/dist/index.js init --registry ../adire-ui/packages/registry/r
   node ../adire-ui/packages/cli/dist/index.js add button
   ```

   `init` ends with a list of things left for you to do, because the starter's stylesheet overrides part of the theme. Do each one.

4. Replace everything in `src/app/page.tsx` with:

   ```tsx
   import { Button } from "@/ui/base/button";

   export default function Home() {
     return <Button>Save the pattern</Button>;
   }
   ```

5. Start the app, and open the address it prints:

   ```bash
   pnpm exec next dev
   ```

When you're done, delete the copy.
