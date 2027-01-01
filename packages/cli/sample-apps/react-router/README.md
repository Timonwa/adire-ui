# React Router sample app

A React Router app in framework mode, which renders on the server. Its import alias is `~/`, not the usual `@/`.

It tests that `npx adire-ui init`:

- keeps the app's own alias, so imports start with `~/ui/`
- sets dark mode with `ThemeModeScript` in `app/root.tsx`

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples react-router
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
   cp -R packages/cli/sample-apps/react-router ../adire-ui-react-router
   cd ../adire-ui-react-router
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../adire-ui/packages/cli/dist/index.js init --registry ../adire-ui/packages/registry/r
   node ../adire-ui/packages/cli/dist/index.js add button
   ```

   `init` ends with a list of things left for you to do, because the starter's stylesheet overrides part of the theme. Do each one.

4. Replace everything in `app/routes/home.tsx` with:

   ```tsx
   import { Button } from "~/ui/base/button";

   export default function Home() {
     return <Button>Save the pattern</Button>;
   }
   ```

5. Start the app, and open the address it prints:

   ```bash
   npx react-router dev
   ```

When you're done, delete the copy.
