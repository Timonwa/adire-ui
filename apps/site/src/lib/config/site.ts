export const SITE_NAME = "Adire UI";
export const SITE_DESCRIPTION =
  "Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look.";

/* The site's address, for the sitemap, robots.txt and share links, with no trailing slash. */
export const SITE_URL = "https://www.adire-ui.com";

/** For a Button or IconButton that leaves the site: it opens a new tab, as an external Link does. */
export const NEW_TAB = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export const GITHUB_URL = "https://github.com/Timonwa/adire-ui";
export const X_HANDLE = "@adire_ui";
export const X_URL = "https://x.com/adire_ui";
export const STORYBOOK_URL = "https://storybook.adire-ui.com/";
export const CONTRIBUTING_URL = `${GITHUB_URL}/blob/main/CONTRIBUTING.md`;
export const CODE_OF_CONDUCT_URL = `${GITHUB_URL}/blob/main/CODE_OF_CONDUCT.md`;
export const SECURITY_URL = `${GITHUB_URL}/blob/main/SECURITY.md`;
export const LICENSE_URL = `${GITHUB_URL}/blob/main/LICENSE`;
export const DISCUSSIONS_URL = `${GITHUB_URL}/discussions`;
export const AUTHOR_URL = "https://tech.timonwa.com";

/** GitHub's editor for a file, by its path from the repo root. */
export function getRepoEditUrl(path: string): string {
  return `${GITHUB_URL}/edit/main/${path}`;
}

/** Where a page's source lives on GitHub, by its path under content/, for "Edit this page on GitHub". */
export function getEditUrl(file: string): string {
  return getRepoEditUrl(`apps/site/content/${file}`);
}
