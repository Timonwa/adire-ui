import "server-only";

/* What the site reads at build time: the docs, the registry and the installed components.
   Server-only, so a client component can never pull a file read into the bundle. */
export {
  findComponent,
  getComponentDescription,
  getComponentHref,
  getInstallDetails,
  isClientComponent,
  listComponentPages,
  listReleasedComponents,
} from "./data/component-pages.data";
export { getBuilderSources } from "./data/builder.data";
export { getHighlightedCode } from "./data/code.data";
export { getReleasesMarkdown, getReleases } from "./data/changelog.data";
export {
  getDocsPageContent,
  getDocsPageSource,
  getRootPageSource,
  getHeadings,
  getDocsNav,
  getFolderPages,
  getPagePlace,
  isUnlisted,
  listDocsSlugs,
  toDocsHref,
  toMarkdown,
} from "./data/docs.data";
export { fetchStarCount } from "./data/github.data";
export { getExports, getProps, getRootElements } from "./data/props.data";
export { COMPONENTS, getComponentsInTier } from "./data/registry.data";
export { getLibraryStats } from "./data/stats.data";
export {
  getReleaseInfo,
  isReleased,
  type ReleaseInfo,
} from "./data/release.data";
export { getStyleSeeds } from "./data/styles.data";
export { listReleaseThemes, readReleaseTheme } from "./data/themes.data";
export { getStoryTitle, listStories } from "./data/stories.data";
export { getStoryCode } from "./data/story-code.data";
