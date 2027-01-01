# What Adire UI does

Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look.

This page describes each thing it does in plain words, for anyone explaining Adire UI on the website, in a post, or in a conversation. The [docs](https://www.adire-ui.com/docs) say how to use each one.

## You own the components

- **They're files in your app.** You read them, change them, and keep them. Nothing is hidden in a package.
- **Updates keep your edits.** When Adire UI changes a component, one command merges the change into your copy. Where you both changed the same lines, it marks them for you to settle.
- **Your changes are safe.** The CLI shows every file it will create or change, then asks. It won't replace or delete a file you edited unless you say so.
- **You always know what you have.** Your app records the version of each component, and the CLI shows which have an update and how your copies differ.
- **Every release is numbered.** The CLI adds components only from a release, never from work in progress.

## One theme file sets the look

- **Change the theme, and every component follows.** Colors, corners, spacing, type, shadows, and motion are all in that one file.
- **A theme is a style plus colors and fonts.** The styles are Balanced, then four pairs of opposites: Compact and Roomy, Sharp and Soft, Plain and Bold, Crisp and Calm. Any style works with any colors.
- **Ready-made themes come with it.** Setup adds the default, the Soft style in cyan, yellow, and slate, and one command switches to another.
- **Your fonts stay yours.** Themes load no fonts, so you never download one you didn't choose.

### Make your own in the theme builder

The theme builder on the website makes a theme from a style, your colors, and your fonts. A sample app changes as you work.

- **It keeps colors readable.** From the colors you pick, it works out the shades for every mode. It warns you when a pair has too little contrast and names the color to change, and it never stops you from taking the theme.
- **You take it the way you work:** as a command that adds it to your app, a prompt for an AI tool, the theme file, or Figma variables.

### Use the same theme in Figma

Any theme, Adire UI's or your own, goes into Figma as variables, with light, dark, and a high-contrast version of each. Shadows and easing stay in the code, because Figma has no variables for them.

## Light, dark, and high contrast

- **Every theme has all of them**, and can follow the device's setting.
- **No flash.** The page opens in the right mode, because it's set before anything is drawn.
- **Your app decides where the choice is kept:** in the browser, in a cookie, or in someone's account.
- **High contrast is automatic.** When a device asks for more contrast, text reaches 7:1 and controls 4.5:1.

## Accessibility is built in and tested

The components are built and tested to meet WCAG 2.2 AA.

- **They work from the keyboard and with a screen reader.** They use the browser's own buttons, links, inputs, and dialogs, and every target is at least 24 pixels.
- **They work in right-to-left languages.** Layouts and arrow keys mirror.
- **They stay readable in forced colors**, the mode Windows calls contrast themes.
- **Every example is tested** in light, dark, high contrast, right-to-left, forced colors, and the tightest spacing, and in the engines behind Chrome, Safari, and Firefox.
- **Your theme can be tested too.** One command checks the contrast of your theme and the CSS you add over it, and names the file to fix.

## It works in any React app

- **One command sets it up.** It finds your framework, folders, import alias, stylesheet, and package manager. It recognizes Next.js, Vite, React Router, TanStack Start, and Astro, and monorepos with a shared UI package.
- **It never guesses with your files.** Where your setup is one it can't edit safely, it leaves the file alone and tells you what to add.
- **Links and images go through your app's own.** Name your router's link and your image component once, and every component uses them.
- **Forms work with any form library, or none.** Custom controls send their value with a plain HTML form.
- **Components render on the server** unless they need the browser.

## The components

- **There are two kinds.** One in base is a single element, such as a button or an input. A composite is put together from other components, such as a dialog or a data table.
- **The same words mean the same thing.** A medium button and a medium input match, and a size that doesn't exist is an error in your editor.
- **They do the whole job.** The data table brings search, filters, sorting, filter chips, paging, and a spoken count of the results, while your app keeps control of the data.
- **Each part can be styled.** Every part has a name, so you can change a card's header without opening the component.
- **Every word can be translated**, including what only a screen reader says.
- **They stay small.** Most need only two small helper packages, and animation is plain CSS.
- **They compile under the React Compiler.**

## Made for AI coding tools

- **An MCP server** gives an AI tool the real components, props, examples, docs, and the values in a theme, so it looks them up instead of guessing. The AI tool can also set Adire UI up, add, update, and remove components, and change the theme, and each change comes as a plan to show you first. It can also check the setup and say how to fix what's wrong. One command connects Claude Code, Cursor, or VS Code.
- **Every docs page has a Markdown copy**, which opens in an AI chat in one click. An `llms.txt` file lists them all.
