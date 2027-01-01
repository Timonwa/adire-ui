# Adire UI's features

What Adire UI does, in plain words. Use it to answer "what does Adire UI do?" on the website, in a post or in a conversation.

## What Adire UI is

Adire UI is a React component library for Tailwind CSS v4. Its components install into your project as source files you own and can edit.

It ships its components in two tiers. Each component in base renders one element, such as a button or an input, or groups several of one, such as a row of avatars. Each composite is built from base, such as a dialog or a data table.

## One theme file for the whole look

The whole look lives in one theme file, not in the component code. Change that file, and every component follows without a single component file changing.

A theme is a style plus colors and fonts. The style sets corners, spacing, type sizes, shadows and motion. Any style works with any colors.

The styles start with Balanced in the middle, then come in opposite pairs: Compact and Roomy, Sharp and Soft, Plain and Bold, Crisp and Calm.

Adire UI ships ready-made themes, each a style with its own colors and fonts. Setup installs the default: the Soft style in cyan, yellow and slate. It works from the first install and is the starting point for your own theme. One command installs another of Adire UI's themes and makes it active.

## The theme builder

The theme builder on Adire UI's website makes your theme. You pick a style, colors and fonts, fine-tune the sliders, and watch a sample dashboard update as you go.

It checks contrast as you work, in light, dark and high contrast. A warning names the color to change, and it never stops you from taking the code.

Get code gives you a command, a prompt for an AI tool, the theme file itself, or the theme as Figma variables. One command writes the theme into your app and makes it active.

## Your theme in Figma

Any theme, Adire UI's or your own, goes into Figma as variables, with a mode for light, dark, and each in high contrast. Download the files from the theme builder, or write them from your app with one command, then drag them into a Figma collection. Figma has no variables for shadows and easing curves, so those stay in the code.

You can pick colors from a list or type your own. Either way, Adire UI picks shades that stay readable in every mode.

## Light, dark and high contrast

Every theme has light and dark modes. The mode is set before the page first paints, so dark mode never flashes light on load.

Your app decides where the reader's choice is kept: in the browser by default, or in a cookie or on their account.

Every theme answers the system's increase-contrast setting. Text then reaches 7:1 contrast and controls 4.5:1, with no extra work from you.

Themes load no fonts. Your app brings its own and passes them to the theme, so Adire UI never adds a font download you didn't choose.

## Components that speak one language

Sizes, corner shapes and tones mean the same thing in every component. A medium button and a medium input match, because both read the same scale.

Those words are typed. A size or tone that doesn't exist fails when the code is checked, before it ever reaches a page.

Every component names its parts, so you can style one part, such as a card's header, without reaching into the component's code.

Every component takes a ref as a plain prop, and its text can be changed through props, so nothing is hard-coded in English.

## Accessible by default

Every component meets WCAG 2.2 AA and is built for the keyboard and screen readers first. Anything you can click is a real button, link or input, and every target is at least 24 pixels.

Every component works right to left, mirroring its layout and its arrow keys, and stays readable in the system's forced colors mode.

The build enforces it. Every story is checked with Axe in light, dark, high contrast, right to left, forced colors and the Compact style, and in Chrome, Safari and Firefox. Every interactive component has a test that drives it by keyboard, and a test of what a screen reader announces.

Every color pair a component paints is measured against its contrast ratio. Installing or switching a theme warns you about any pair that falls short, and your app can run the same check on its own theme and overrides. When your own CSS causes a failure, the check names the file.

## Built on the browser

Adire UI uses the browser's own elements. Dialogs use the native dialog, menus and tooltips use the Popover API, and the accordion and Collapsible use the details element.

Overlays animate with CSS alone, with no motion library. Most components need only two small helper packages.

Form controls work with any form setup, or none. Custom controls submit their value through a hidden input, so a plain form works.

Components render on the server by default. Only the ones that need the browser are client components.

## Complete components

Components do the whole job, not just the look. The data table brings search, filters, sorting, removable filter chips, paging and a screen-reader announcement of the results.

Your app keeps control of the data. The table reports what the reader asked for, and your app fetches and sorts.

## You own the code

Adire UI has its own command-line tool. It sets Adire UI up, adds components with everything they need, updates them, removes them, switches and checks themes, writes a theme as Figma variables, and shows what changed.

Setup detects your framework, folders, import alias, stylesheet and package manager, including monorepos. It works in any React setup, such as a Next.js or Vite app. Where your app is set up in a way it can't edit safely, it leaves the file alone and tells you what to add.

A file you've changed is kept. The tool won't overwrite or delete your edits unless you ask it to, and a file of your own with a component's name is never replaced.

Links and images go through your own router and image component, so Adire UI fits any React setup without depending on one framework.

## Versioned releases

Adire UI ships in numbered releases, each with a changelog, so you know what you installed and what changed since. The tool installs only from the latest release, never from work in progress.

Your app records the version of every component it adds. `adire-ui list` shows each one's version and whether your copy still matches Adire UI's latest.

Because each version is kept, updating knows exactly what you started from. It merges Adire UI's changes into the copies you've edited instead of overwriting them, and marks any line you both changed for you to settle.

## Ready for AI tools

The website serves an llms.txt file, and every docs page can be copied as Markdown or opened in an AI chat with one click.

Adire UI's MCP server, `npx adire-ui mcp`, gives an AI coding tool the components, each prop with its allowed values and default, the examples, and your theme's tokens, read from the same registry the CLI installs from. `npx adire-ui mcp add` connects Claude Code, Cursor or VS Code to it.

Because sizes, tones and parts are fixed words, an AI coding tool has a clear vocabulary to follow instead of inventing its own styles.

## Quality behind it

Tests check that every file installs, every dependency resolves, every theme declares every value, and the published registry matches the source. The tool also sets up a real app of each kind Adire UI supports, adds every component and builds it.

Every component compiles under the React Compiler, and the code uses standard formatting, so installing a component never shows up as a whitespace change.
