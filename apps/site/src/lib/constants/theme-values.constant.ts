import type { ThemeStripSwatch, ThemeValueGroup } from "@/lib/types";

const RAMP_STEPS = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
];

const toRamp = (family: string): ThemeStripSwatch[] =>
  RAMP_STEPS.map((step) => ({
    label: step,
    name: `--color-${family}-${step}`,
  }));

/* `primary` is the one tone whose variables have another name, so the two are passed apart. */
function toTone(
  role: string,
  extras: readonly ("text" | "bg" | "border")[] = [],
): ThemeStripSwatch[] {
  return [
    { label: role, name: `--${role}` },
    { label: "-strong", name: `--${role}-strong` },
    {
      label: `on-${role}`,
      name: `--on-${role}`,
      sample: "text",
      on: `--${role}`,
    },
    { label: "-soft", name: `--${role}-soft` },
    { label: "-soft-hover", name: `--${role}-soft-hover` },
    ...extras.map((extra) => ({
      label: `-${extra}`,
      name: `--${role}-${extra}`,
      sample: extra === "bg" ? ("fill" as const) : extra,
    })),
  ];
}

const STATUS_EXTRAS = ["text", "bg", "border"] as const;

/** What each group on the Theme parts pages lists. The values themselves are read from the theme file, never written here. */
export const THEME_VALUES = {
  surfaces: {
    kind: "table",
    label: "Surface colors",
    sample: "fill",
    entries: [
      { name: "--bg", className: "bg-bg", description: "The page" },
      {
        name: "--bg-subtle",
        className: "bg-bg-subtle",
        description:
          "A quiet area, such as a striped table row or a read-only field",
      },
      {
        name: "--bg-inset",
        className: "bg-bg-inset",
        description:
          "An area that stands out more, such as an outlined table's header",
      },
      {
        name: "--surface",
        className: "bg-surface",
        description: "A surface on the page, such as a ChoiceCard or a Menubar",
      },
      {
        name: "--surface-raised",
        className: "bg-surface-raised",
        description:
          "A surface above the page, such as a menu, a dialog, or a toast",
      },
      {
        name: "--card-bg",
        className: "bg-card-bg",
        description: "A Card",
      },
      {
        name: "--card-border",
        className: "border-card-border",
        description: "A Card's border",
        sample: "border",
      },
      {
        name: "--field",
        className: "bg-field",
        description: "A form field, such as an Input",
      },
      {
        name: "--overlay",
        className: "bg-overlay",
        description: "The shade behind a dialog or a drawer",
      },
    ],
  },
  text: {
    kind: "table",
    label: "Text colors",
    sample: "text",
    entries: [
      { name: "--text", className: "text-text", description: "Body text" },
      {
        name: "--heading",
        className: "text-heading",
        description: "Headings, and a component's title",
      },
      {
        name: "--muted",
        className: "text-muted",
        description: "Secondary text, such as a description",
      },
      {
        name: "--subtle",
        className: "text-subtle",
        description: "Quieter text, such as a field's placeholder",
      },
      {
        name: "--disabled",
        className: "text-disabled",
        description:
          "Text on a disabled control of your own. Adire UI's components fade instead",
      },
      {
        name: "--link",
        className: "text-link",
        description: "An underlined Link. It follows `--accent`",
      },
      {
        name: "--link-hover",
        className: "text-link-hover",
        description: "That link on hover. It follows `--accent-strong`",
      },
      {
        name: "--nav-item",
        className: "text-nav-item",
        description: "An item in a set, such as a link in Breadcrumbs",
      },
      {
        name: "--nav-item-hover",
        className: "text-nav-item-hover",
        description: "That item on hover",
      },
      {
        name: "--nav-item-current",
        className: "text-nav-item-current",
        description: "The current item, for navigation of your own",
      },
    ],
  },
  borders: {
    kind: "table",
    label: "Border colors",
    sample: "border",
    entries: [
      {
        name: "--border",
        className: "border-border",
        description: "Dividers, and the borders of menus and dialogs",
      },
      {
        name: "--border-strong",
        className: "border-border-strong",
        description:
          "A border the reader has to see, such as a field's or an outline button's",
      },
      {
        name: "--border-focus",
        className: "border-border-focus",
        description: "The focus ring",
      },
    ],
  },
  tones: {
    kind: "strips",
    label: "Tones",
    head: "Tone",
    hasDark: true,
    rows: [
      {
        title: "primary",
        description: "Your main color, for the action that matters most",
        swatches: toTone("accent", ["text"]),
      },
      {
        title: "secondary",
        description: "Your supporting color",
        swatches: toTone("secondary", ["text"]),
      },
      {
        title: "neutral",
        description: "Gray, for everything that doesn't need a color",
        swatches: toTone("neutral"),
      },
      {
        title: "success",
        description: "Something worked",
        swatches: toTone("success", STATUS_EXTRAS),
      },
      {
        title: "warning",
        description: "Something needs care",
        swatches: toTone("warning", STATUS_EXTRAS),
      },
      {
        title: "danger",
        description: "Something failed, or can't be undone",
        swatches: toTone("danger", STATUS_EXTRAS),
      },
      {
        title: "info",
        description: "Something worth knowing",
        swatches: toTone("info", STATUS_EXTRAS),
      },
    ],
  },
  media: {
    kind: "table",
    label: "Colors for photos and ratings",
    sample: "fill",
    entries: [
      {
        name: "--media-scrim",
        className: "bg-media-scrim",
        description: "The shade between a photo and the text over it",
      },
      {
        name: "--on-media",
        className: "text-on-media",
        description: "Text over a photo, such as a PhotoGrid caption",
        sample: "text",
        on: "--media-scrim",
      },
      {
        name: "--rating",
        className: "fill-rating",
        description:
          "A filled star in Rating. It's the same in light and dark mode",
      },
    ],
  },
  ramps: {
    kind: "strips",
    label: "Color ramps",
    head: "Ramp",
    hasDark: false,
    rows: [
      {
        title: "primary",
        description: "Your main color",
        swatches: toRamp("primary"),
      },
      {
        title: "secondary",
        description: "Your supporting color",
        swatches: toRamp("secondary"),
      },
      {
        title: "base",
        description: "The gray for the page, text, and borders",
        swatches: toRamp("base"),
      },
      {
        title: "success",
        description: "The same green in every theme",
        swatches: toRamp("success"),
      },
      {
        title: "warning",
        description: "The same amber in every theme",
        swatches: toRamp("warning"),
      },
      {
        title: "danger",
        description: "The same red in every theme",
        swatches: toRamp("danger"),
      },
      {
        title: "info",
        description: "The same blue in every theme",
        swatches: toRamp("info"),
      },
    ],
  },
  tints: {
    kind: "strips",
    label: "Decorative colors",
    head: "Set",
    hasDark: false,
    rows: [
      {
        title: "tint",
        description: "The same in every theme and mode",
        swatches: Array.from({ length: 11 }, (_, index) => ({
          label: `${index + 1}`,
          name: `--color-tint-${index + 1}`,
        })),
      },
    ],
  },
  fonts: {
    kind: "table",
    label: "Fonts",
    sample: "type",
    entries: [
      {
        name: "--font-sans",
        className: "font-sans",
        description: "Body text and components",
      },
      {
        name: "--font-display",
        className: "font-display",
        description: "Headings",
      },
      {
        name: "--font-mono",
        className: "font-mono",
        description: "Code and keyboard keys",
      },
    ],
  },
  weights: {
    kind: "table",
    label: "Font weights",
    sample: "type",
    hasValue: true,
    entries: [
      {
        name: "--font-weight-normal",
        className: "font-normal",
        description: "Text that goes back to normal inside something heavier",
      },
      {
        name: "--font-weight-medium",
        className: "font-medium",
        description: "Labels, badges, and tabs",
      },
      {
        name: "--font-weight-semibold",
        className: "font-semibold",
        description: "Buttons, titles, and `<strong>`",
      },
      {
        name: "--font-weight-bold",
        className: "font-bold",
        description: "Your own text. Adire UI's components don't use it",
      },
    ],
  },
  textSizes: {
    kind: "table",
    label: "Text sizes",
    sample: "type",
    entries: [
      {
        name: "--text-2xs",
        className: "text-2xs",
        description: "The smallest text, such as a small badge",
      },
      {
        name: "--text-xs",
        className: "text-xs",
        description: "A field's description and error",
      },
      {
        name: "--text-sm",
        className: "text-sm",
        description: "Buttons, menus, and labels at `md`",
      },
      {
        name: "--text-base",
        className: "text-base",
        description: "Body text, and most controls at `lg` and `xl`",
      },
      {
        name: "--text-lg",
        className: "text-lg",
        description: "Most controls at `2xl`",
      },
      {
        name: "--text-xl",
        className: "text-xl",
        description: "Most controls at `3xl`",
      },
      {
        name: "--text-2xl",
        className: "text-2xl",
        description: "A large title, such as an AlertDialog's at `2xl`",
      },
      {
        name: "--text-3xl",
        className: "text-3xl",
        description: "The number in a Stat at `md`",
      },
      {
        name: "--text-4xl",
        className: "text-4xl",
        description: "The number in a Stat at `lg`",
      },
    ],
  },
  headings: {
    kind: "table",
    label: "Heading sizes",
    sample: "heading",
    entries: [
      { name: "--heading-1", description: "`h1`" },
      { name: "--heading-2", description: "`h2`" },
      { name: "--heading-3", description: "`h3`" },
      { name: "--heading-4", description: "`h4`" },
      { name: "--heading-5", description: "`h5` and `h6`" },
    ],
  },
  corners: {
    kind: "table",
    label: "Corners",
    sample: "corner",
    hasValue: true,
    entries: [
      {
        name: "--radius-xs",
        className: "rounded-xs",
        description: "Highlighted text, such as a Mark",
      },
      {
        name: "--radius-sm",
        className: "rounded-sm",
        description: "Inline code",
      },
      {
        name: "--radius-md",
        className: "rounded-md",
        description: "Buttons, fields, and menus",
      },
      {
        name: "--radius-lg",
        className: "rounded-lg",
        description: "Cards, alerts, tables, dialogs, and toasts",
      },
      {
        name: "--radius-xl",
        className: "rounded-xl",
        description: "Only what you ask for, with `radius` or the class",
      },
      {
        name: "--radius-2xl",
        className: "rounded-2xl",
        description: "Only what you ask for, with `radius` or the class",
      },
      {
        name: "--radius-3xl",
        className: "rounded-3xl",
        description: "Only what you ask for, with `radius` or the class",
      },
    ],
  },
  shadows: {
    kind: "table",
    label: "Shadow levels",
    sample: "shadow",
    entries: [
      {
        name: "--elevation-1",
        className: "shadow-1",
        description:
          "Small moving parts, such as a Switch's thumb or the chosen option in SegmentedControl",
      },
      {
        name: "--elevation-2",
        className: "shadow-2",
        description: "A Tooltip",
      },
      {
        name: "--elevation-3",
        className: "shadow-3",
        description: "Menus, popovers, toasts, and a `raised` Card",
      },
      {
        name: "--elevation-4",
        className: "shadow-4",
        description: "Dialogs and drawers",
      },
      {
        name: "--hover-shadow",
        className: "shadow-hover",
        description: "A Card or a Banner that's a link, on hover",
      },
      {
        name: "--cta-shadow",
        className: "shadow-cta",
        description: "A `solid` Button in the `primary` tone",
      },
      {
        name: "--cta-hover-shadow",
        className: "shadow-cta-hover",
        description:
          "Your own main button on hover. Adire UI's keeps `--cta-shadow`",
      },
      {
        name: "--glass-shadow",
        className: "shadow-glass",
        description: "Glass. It follows `--elevation-3`",
      },
    ],
  },
  glass: {
    kind: "table",
    label: "Glass colors",
    sample: "fill",
    entries: [
      {
        name: "--glass-bg",
        className: "bg-glass-bg",
        description: "The see-through fill",
      },
      {
        name: "--glass-border",
        className: "border-glass-border",
        description: "The border",
        sample: "border",
      },
    ],
  },
  durations: {
    kind: "table",
    label: "Durations",
    sample: "none",
    hasValue: true,
    entries: [
      {
        name: "--duration-fast",
        className: "duration-fast",
        description:
          "Small changes, such as a field's border on focus, and opening a menu, a popover, or a tooltip",
      },
      {
        name: "--duration-base",
        className: "duration-base",
        description:
          "A dialog opening, a Switch turning on, and an Accordion item opening",
      },
      {
        name: "--duration-slow",
        className: "duration-slow",
        description:
          "Larger movement, such as a Drawer sliding in, a ProgressBar filling, or a linked Card lifting",
      },
    ],
  },
  easings: {
    kind: "table",
    label: "Easing curves",
    sample: "none",
    hasValue: true,
    entries: [
      {
        name: "--ease-out-expo",
        className: "ease-out-expo",
        description:
          "Starts fast and settles. Most movement uses it, such as a dialog or a Switch",
      },
      {
        name: "--ease-out-quint",
        className: "ease-out-quint",
        description: "Starts fast and settles. A Drawer uses it on the way in",
      },
      {
        name: "--ease-in-out-soft",
        className: "ease-in-out-soft",
        description:
          "Starts and ends slowly. A Drawer uses it on the way out, and so do Toast and Overlay",
      },
      {
        name: "--ease-spring",
        className: "ease-spring",
        description:
          "Goes a little too far, then settles. It's for your own elements",
      },
    ],
  },
  layers: {
    kind: "table",
    label: "Layers",
    sample: "none",
    hasValue: true,
    entries: [
      {
        name: "--z-sticky",
        className: "z-(--z-sticky)",
        description: "A header or a bar that sticks",
      },
      {
        name: "--z-dropdown",
        className: "z-(--z-dropdown)",
        description: "A dropdown you build yourself",
      },
      {
        name: "--z-overlay",
        className: "z-(--z-overlay)",
        description: "Overlay, and the shade in LoadingState",
      },
      {
        name: "--z-modal",
        className: "z-(--z-modal)",
        description: "A panel over an Overlay",
      },
      {
        name: "--z-popover",
        className: "z-(--z-popover)",
        description: "A small panel that can open over a dialog of your own",
      },
      {
        name: "--z-toast",
        className: "z-(--z-toast)",
        description: "Toast, and SkipLink while it has focus",
      },
    ],
  },
} as const satisfies Record<string, ThemeValueGroup>;

export type ThemeValueGroupName = keyof typeof THEME_VALUES;
