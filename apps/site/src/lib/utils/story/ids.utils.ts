/** A story's export name as Storybook writes it in URLs: "VariantsAndTones" becomes "variants-and-tones". */
export function toStoryId(exportName: string): string {
  return exportName
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

/** The address of one of the landing page's demos, for the iframe that shows it. */
export function getDemoUrl(name: string): string {
  return `/preview/demo/${name}/`;
}

/** The address of Indigo House in one of the release's themes, for the Themes page's frames. */
export function getThemePreviewUrl(name: string): string {
  return `/preview/theme/${name}/`;
}

/** The address of one story on its own, for the iframe a preview loads. */
export function getPreviewUrl(
  tier: string,
  name: string,
  exportName: string,
): string {
  return `/preview/${tier}/${name}/${toStoryId(exportName)}/`;
}
