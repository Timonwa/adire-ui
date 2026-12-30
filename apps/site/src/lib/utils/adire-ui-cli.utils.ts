/* The theme builder runs the CLI's own code, so a preset gives the same theme here as
   `npx adire-ui theme --preset` does. Only the CLI's pure modules: nothing that reads files. */
export {
  COLORS,
  FONTS,
  GRAYS,
  SLIDERS,
  SLIDER_ORDER,
  STYLES,
  PresetError,
  decodePreset,
  encodePreset,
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
} from "adire-ui/dist/preset.js";
export {
  FONT_STACKS,
  THEME_PARTS,
  composeTheme,
  type ThemePart,
} from "adire-ui/dist/custom-theme.js";
export {
  GRAY_SWATCHES,
  PRESET_SWATCHES,
  STEPS,
  colorRamp,
} from "adire-ui/dist/colors.js";
export {
  TOKEN_MODES,
  figmaTokenFiles,
  themeTokenSets,
  type TokenMode,
} from "adire-ui/dist/design-tokens.js";
