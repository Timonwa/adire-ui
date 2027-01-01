# Adire UI's logo

Adire UI's logo and icon, as image files and as a React component for the website and Storybook. This package is private and isn't published.

The logo is finished, and its colors and lettering are fixed. Use these files as they are.

## Pick a file

| For                              | On a light background  | On a dark background         |
| -------------------------------- | ---------------------- | ---------------------------- |
| The logo, with the name          | `svg/logo.svg`         | `svg/logo-light.svg`         |
| The icon, on its own             | `svg/icon.svg`         | `svg/icon-light.svg`         |
| The logo, where SVG doesn't work | `rasters/logo.png`     | `rasters/logo-light.png`     |
| A profile picture                | `rasters/icon-512.png` | `rasters/icon-light-512.png` |

`rasters/` also has the browser tab icon, the phone icon, and the header images for X.

## Use the component

In the website or Storybook:

```tsx
import { AdireUiLogo } from "@adire-ui/brand";

export function Header() {
  return <AdireUiLogo height={24} />;
}
```

Pass `color="light"` on a dark background, and `variant="icon"` for the icon on its own.

## See it

From the root of the repo, this shows every file, with the rules for space and size, in Storybook's Brand section:

```bash
ADIRE_UI_BRAND=1 pnpm storybook
```
