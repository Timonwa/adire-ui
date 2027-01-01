# Vite sample app

A React app that Vite builds and the browser draws, with no server. It starts without Tailwind CSS or an import alias, and its stylesheet is the kind a new Vite app comes with.

It tests that `npx adire-ui init`:

- adds Tailwind CSS v4 and the `@/` import alias
- sets dark mode with `public/adire-ui-mode.js`, loaded from `index.html`
- lists the starter styles in `src/index.css` that would hide your theme

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples vite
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
   cp -R packages/cli/sample-apps/vite ../adire-ui-vite
   cd ../adire-ui-vite
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../adire-ui/packages/cli/dist/index.js init --registry ../adire-ui/packages/registry/r
   node ../adire-ui/packages/cli/dist/index.js add button
   ```

   `init` ends with a list of things left for you to do, because the starter's stylesheet overrides the theme. Until you do them, the button is the starter's purple. The quick way is to delete everything in `src/index.css` except the lines that start with `@import`.

4. Replace everything in `src/App.tsx` with:

   ```tsx
   import { Button } from "@/ui/base/button";

   export default function Home() {
     return <Button>Save the pattern</Button>;
   }
   ```

5. Start the app, and open the address it prints:

   ```bash
   npx vite
   ```

When you're done, delete the copy.
