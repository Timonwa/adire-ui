/** A docs page's share-image file name: its slug with "/" as "--", such as "theming--fonts.png". */
export const toShareImageName = (slug: string) =>
  `${slug ? slug.replace(/\//g, "--") : "index"}.png`;

export const fromShareImageName = (name: string) => {
  const slug = name.replace(/\.png$/, "");
  return slug === "index" ? "" : slug.replace(/--/g, "/");
};
