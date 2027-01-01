/** Pure helpers: Adire UI's own from its source (cn, scales, number, refs) and the site's. */
export {
  COLORS,
  FONTS,
  GRAYS,
  GRAY_SWATCHES,
  PRESET_SWATCHES,
  SLIDERS,
  SLIDER_ORDER,
  STYLES,
  PresetError,
  decodePreset,
  encodePreset,
  FONT_STACKS,
  THEME_PARTS,
  composeTheme,
  TOKEN_MODES,
  figmaTokenFiles,
  themeTokenSets,
  type TokenMode,
  type Color,
  type Font,
  type Gray,
  type Preset,
  type PresetColor,
  type PresetBaseColor,
  type PresetFont,
  type PresetSliders,
  type SliderName,
  type Style,
  type ThemePart,
} from "./adire-ui-cli.utils";
export {
  defaultPreset,
  shufflePreset,
  toThemeFileName,
} from "./builder-preset.utils";
export { cn } from "@/lib/utils/cn";
export { checkThemeContrast, type ContrastFailure } from "./contrast.utils";
export { readHighContrastColors } from "./high-contrast.utils";
export { formatStarCount } from "./github.utils";
export { getListSeparator } from "./list.utils";
export { getNavSection, getSidebar, getSidebarTitle } from "./nav.utils";
export {
  clampNumber,
  formatNumberWithLocale,
  addDecimals,
  roundNumberToNearest,
  calculateNumberPercentage,
  type ClampNumberOptions,
  type FormatNumberWithLocaleOptions,
  type CalculateNumberPercentageOptions,
} from "@/lib/utils/number";
export {
  SEARCH_SECTIONS,
  loadPagefind,
  toResult,
  type SearchSection,
  type SearchResult,
  type Pagefind,
} from "./pagefind.utils";
export { useMergedRefs } from "@/lib/utils/refs";
export { zipFiles, type ZipEntry } from "./zip.utils";
export {
  SIZES,
  TONES,
  SWATCHES,
  SWATCH_COLORS,
  RADIUS_STEPS,
  RADIUS_CLASSES,
  GAPS,
  GAP_PX,
  GAP_CLASSES,
  FOCUS_RING,
  FOCUS_RING_INSET,
  DISABLED,
  TEXT_CLASSES,
  TEXT_DENSE_CLASSES,
  FIELD_HEIGHT_CLASSES,
  FIELD_TEXT_CLASSES,
  FIELD_BUTTON_SIZE_FOR,
  LIVE_LEVELS,
  LIVE_ROLES,
  PANEL,
  PANEL_WIDTHS,
  PANEL_WIDTH_CLASSES,
  SCRIM,
  PASSIVE_VARIANTS,
  SOLID_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  MESSAGE_TONE_CLASSES,
  SURFACE_TONE_CLASSES,
  FILL_TONE_CLASSES,
  ACCENT_TONE_CLASSES,
  LINK_VARIANT_CLASSES,
  type Size,
  type Tone,
  type SwatchKey,
  type SwatchColor,
  type Radius,
  type Gap,
  type LiveLevel,
  type PanelWidth,
  type PassiveVariant,
  type LinkVariant,
} from "@/lib/utils/scales";
export { scopeTheme } from "./scope-theme.utils";
export {
  PREVIEW_HEIGHT,
  PREVIEW_READY,
  PREVIEW_REPORT,
  isPreviewHeight,
  isPreviewMessage,
  isPreviewReady,
  isPreviewReport,
  postPreviewMessage,
  type PreviewHeightMessage,
  type PreviewMessage,
  type PreviewReportMessage,
} from "./preview-message.utils";
export { getDemoUrl, getThemePreviewUrl } from "./preview-url.utils";
export { highlightCode } from "./highlight-code.utils";
export { getPropsElement, type PropsElement } from "./props.utils";
export { formatDay } from "./date.utils";
