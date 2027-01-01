# Astro sample app

An Astro app with nothing added: no React, no Tailwind CSS, and no stylesheet.

It tests that `npx adire-ui init`:

- adds React and Tailwind CSS v4 to the app
- creates `src/styles/global.css` and loads it in the page
- sets dark mode with `ThemeModeScript` in `src/pages/index.astro`

## Test it with one command

From the root of the Adire UI repo:

```bash
pnpm test:samples astro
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
   cp -R packages/cli/sample-apps/astro ../adire-ui-astro
   cd ../adire-ui-astro
   ```

3. Set up Adire UI and add a button:

   ```bash
   node ../adire-ui/packages/cli/dist/index.js init --registry ../adire-ui/packages/registry/r
   node ../adire-ui/packages/cli/dist/index.js add button
   ```

   `init` ends with a note about other pages. This app has only one, so there's nothing to do.

4. In `src/pages/index.astro`, add this line under the other imports at the top:

   ```tsx
   import { Button } from "@/ui/base/button";
   ```

   Then replace `<h1>Astro</h1>` with:

   ```astro
   <Button>Save the pattern</Button>
   ```

5. Start the app, and open the address it prints:

   ```bash
   npx astro dev
   ```

When you're done, delete the copy.
