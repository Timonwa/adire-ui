/** The address of one example's frame: a landing page demo's name, or a docs example's id. */
export function getExampleUrl(id: string): string {
  return `/preview/example/${id}/`;
}

/** The address of Indigo House in one of the release's themes, for the Themes page's frames. */
export function getThemePreviewUrl(name: string): string {
  return `/preview/theme/${name}/`;
}
