/** The address of one landing page demo's frame, by its name in `HOME_DEMOS`. */
export function getDemoUrl(name: string): string {
  return `/preview/demo/${name}/`;
}

/** The address of Indigo House in one of Adire UI's themes, for the Themes page's frames. */
export function getThemePreviewUrl(name: string): string {
  return `/preview/theme/${name}/`;
}
