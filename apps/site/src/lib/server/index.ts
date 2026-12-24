import "server-only";

/* What the site reads at build time: the docs, the registry and the installed components.
   Server-only, so a client component can never pull a file read into the bundle. */
export { findComponent, getInstallDetails } from "./data/component-pages.data";
export { getBuilderSources } from "./data/builder.data";
export { getReleasesMarkdown, getReleases } from "./data/changelog.data";
export {
  getDocsPageContent,
  getDocsPageSource,
  getRootPageSource,
  getDocsNav,
  getFolderPages,
  getPagePlace,
  isUnlisted,
  listDocsSlugs,
  toDocsHref,
} from "./data/docs.data";
export { getDocsPageMarkdown } from "./data/docs-markdown.data";
export { fetchStarCount } from "./data/github.data";
export {
  getExports,
  getProps,
  getRootElements,
  getSlots,
} from "./data/props.data";
export { getLibraryStats, getStorybookPath } from "./data/stats.data";
export { getRegistryVersion, readTheme } from "./data/registry.data";
export { getStyleSeeds } from "./data/styles.data";
export { listThemes } from "./data/themes.data";
