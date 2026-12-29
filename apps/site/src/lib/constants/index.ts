/** Frozen values the site shares: navigation, package runners, preview widths and style notes. */
export { MAIN_NAV, FOOTER_COLUMNS } from "./nav.constant";
export {
  PACKAGE_MANAGERS,
  PACKAGE_RUNNERS,
  isPackageManager,
  type PackageManager,
} from "./package-runner.constant";
export {
  PREVIEW_WIDTHS,
  isPreviewWidth,
  type PreviewWidth,
  type PreviewMode,
} from "./preview.constant";
export { STYLE_NOTES } from "./theme.constant";
export {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_TONES,
  isBlogCategory,
  toCategoryTitle,
  type BlogCategory,
} from "./blog.constant";
