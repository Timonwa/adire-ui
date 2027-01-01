/** A docs page's share-image name: its slug with "/" as "--", such as "theming--fonts". */
export const toShareImageName = (slug: string) =>
  slug ? slug.replace(/\//g, "--") : "index";

/** The slug of the docs page a share image belongs to. */
export const fromShareImageName = (name: string) =>
  name === "index" ? "" : name.replace(/--/g, "/");
