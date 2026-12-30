/*
 * Every vocabulary the components share: what each prop word means in classes.
 *
 * Edit here to change which token a word points at: send `RADIUS_CLASSES.md` to a larger step
 * and every component's `radius="md"` follows; send `GAP_CLASSES.lg` somewhere else and every
 * collection spaced by `lg` follows. To change what the steps are *worth* (rounder,
 * denser, larger type), edit the theme instead; that is a look, not a vocabulary.
 *
 * Three layers, and this is the middle one:
 *
 *   1. the theme file    what the look is worth: the palette, the radius scale, the
 *                        density, the type scale, fonts and depth
 *   2. this file         which token each prop word maps to, as classes
 *   3. the components    which of those words they accept
 *
 * A new brand color is layer 1, and so is a squarer or denser look. Layer 2 names the
 * step `md`; layer 1 sets what `md` is worth. A component that should refuse `full` is
 * layer 3.
 *
 * The maps are TypeScript rather than CSS because Tailwind CSS compiles the classes it
 * finds in source: a class name has to appear here as a literal string to exist at
 * all. Build one with a template string and it silently produces no CSS.
 *
 * To let a component take fewer values, narrow its prop rather than writing a second
 * map: `Exclude<Radius, "full">` keeps one vocabulary and makes the unwanted value a
 * type error.
 */

import type { ReactNode } from "react";

/** The size ladder, smallest first: the words a component's `size` prop takes. */
export const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
/** A step on the size ladder, from `xs` to `3xl`. */
export type Size = (typeof SIZES)[number];

/** The tone families, in the order the docs list them: `primary`, `secondary` and `neutral`, then the status tones. */
export const TONES = [
  "primary",
  "secondary",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
/** A tone family. `success`, `warning`, `danger` and `info` mark a status; the others are for decoration. */
export type Tone = (typeof TONES)[number];

/** The tones with no status meaning, for a control where color is only style, such as a Checkbox or a Slider. */
export const BRAND_TONES = [
  "primary",
  "secondary",
  "neutral",
] as const satisfies readonly Tone[];
/** A tone with no status meaning: `primary`, `secondary` or `neutral`. */
export type BrandTone = (typeof BRAND_TONES)[number];

/**
 * The fixed decorative palette (`--color-tint-*`), for a color that means nothing but
 * "this one, not that one", such as a label, a folder or a calendar. Kept apart from
 * `TONES`, which carry meaning and must not be chosen for decoration.
 *
 * Store the `key`. It is stable, readable in a database and survives a re-theme;
 * `token` is what it paints with, and the labels name the hue because the tint
 * values hold across themes.
 */
export const SWATCHES = [
  { key: "light-gray", color: "var(--color-tint-1)", label: "Light gray" },
  { key: "gray", color: "var(--color-tint-2)", label: "Gray" },
  { key: "brown", color: "var(--color-tint-3)", label: "Brown" },
  { key: "orange", color: "var(--color-tint-4)", label: "Orange" },
  { key: "amber", color: "var(--color-tint-5)", label: "Amber" },
  { key: "green", color: "var(--color-tint-6)", label: "Green" },
  { key: "teal", color: "var(--color-tint-7)", label: "Teal" },
  { key: "blue", color: "var(--color-tint-8)", label: "Blue" },
  { key: "purple", color: "var(--color-tint-9)", label: "Purple" },
  { key: "pink", color: "var(--color-tint-10)", label: "Pink" },
  { key: "red", color: "var(--color-tint-11)", label: "Red" },
] as const;

/** A swatch's key, such as `teal`: the value to store. */
export type SwatchKey = (typeof SWATCHES)[number]["key"];
/** A swatch's CSS color, a `var(--color-tint-<n>)`. */
export type SwatchColor = (typeof SWATCHES)[number]["color"];

/** Maps each key to its CSS color, to paint a stored key. */
export const SWATCH_COLORS = Object.fromEntries(
  SWATCHES.map((swatch) => [swatch.key, swatch.color]),
) as Record<SwatchKey, SwatchColor>;

/**
 * The rounding ladder, squarest first: this array is its order, and the record below
 * maps each step to its class.
 */
export const RADIUS_STEPS = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "full",
] as const;
/** A step on the rounding ladder, from `none` to `full`. */
export type Radius = (typeof RADIUS_STEPS)[number];

/**
 * The `rounded-*` class for each `radius` step. `none` through `3xl` are steps on the
 * theme's ladder, so a rounder or squarer theme moves them; `full` is a shape, a pill
 * or a circle, that every theme renders the same.
 */
/* `full` is an infinite radius, which CSS clamps to a stadium on a box wider than it is
   tall and a circle on a square one. A default belongs on the ladder: reach for `full`
   only where the shape carries meaning, such as a switch's moving thumb, an avatar or a dot. */
export const RADIUS_CLASSES: Record<Radius, string> = {
  none: "rounded-none",
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  "3xl": "rounded-3xl",
  full: "rounded-full",
};

/** The gap ladder: `none`, then the size ladder. */
export const GAPS = ["none", ...SIZES] as const;
/** A step on the gap ladder, from `none` to `3xl`. */
export type Gap = (typeof GAPS)[number];

/**
 * The space between items at each gap step, in pixels, for layouts measured in
 * JavaScript, such as a justified photo grid that computes its rows. CSS layouts read
 * `GAP_CLASSES`; edit both together, or the two kinds of layout stop matching.
 */
export const GAP_PX: Record<Gap, number> = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
};

/** The `gap-*` class for each gap step, for layouts CSS handles. Keep it in step with `GAP_PX`. */
export const GAP_CLASSES: Record<Gap, string> = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-5",
  xl: "gap-6",
  "2xl": "gap-8",
  "3xl": "gap-10",
};

/**
 * The ring drawn around whatever has keyboard focus. Every focusable component uses
 * it, so editing it changes the focus style across the library at once.
 */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/**
 * The same ring drawn inside the element's edge. For controls that sit flush against
 * their container, where an outset ring would be clipped.
 */
export const FOCUS_RING_INSET =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus";

/**
 * The same outline, drawn on the visible part when the focusable element is a hidden
 * native input beside it, marked `peer`: a switch's track, a segment's label.
 */
export const FOCUS_RING_PEER =
  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus";

/**
 * A bar under a pressed toggle button's label, read from `aria-pressed`, so its state
 * shows as a shape and never rests on color alone (1.4.1). Needs `relative` on the button.
 */
export const PRESSED_MARK =
  "after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-current after:opacity-0 aria-pressed:after:opacity-100";

/**
 * How an unavailable control looks and behaves: dimmed, and ignoring the pointer. It
 * stays in the accessibility tree, so a screen reader still finds it and reports it as
 * unavailable.
 *
 * Both spellings dim. Only the real attribute drops the pointer: a control marked
 * `aria-disabled` stays focusable and hoverable, and swallows the activation in
 * JavaScript instead.
 */
export const DISABLED =
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50";

/**
 * Grows a control's hit area to at least 24 by 24 CSS px (WCAG 2.5.8) without changing
 * how it looks: an invisible `::before`, centered, never smaller than the element and
 * stacked under its content. Fixed in px, so it holds at any density. Goes on an element
 * whose clicks reach the control: the control itself, or a label around it.
 */
export const TARGET_FLOOR =
  "relative isolate before:absolute before:-z-10 before:inset-[min(0px,calc(50%-12px))]";

/**
 * The text size at each size step, growing with the step, for components read one at a
 * time, such as menus and messages. `TEXT_DENSE_CLASSES` is the other ladder.
 */
export const TEXT_CLASSES: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

/**
 * The text size at each size step, held back, for components that show a lot at once:
 * tables, breadcrumbs, rows of pages. A step here buys density instead of room.
 */
export const TEXT_DENSE_CLASSES: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

/** How a table draws its lines, for the `variant` of Table and DataTable, from no lines to every cell. */
export const TABLE_VARIANTS = [
  "borderless",
  "plain",
  "outline",
  "bordered",
] as const;
/** A table's `variant`: `borderless` draws no lines, `plain` a line between rows, `outline` adds a frame and a filled header, and `bordered` draws a line around every cell too. */
export type TableVariant = (typeof TABLE_VARIANTS)[number];

/**
 * The height of a form control at each size step. Input, NativeSelect and Select all
 * read it, so they line up in one row, and a height changed here keeps the row matching.
 */
/* Text fields share FIELD_TEXT_CLASSES for padding and type; a select adds room for its chevron on top. */
export const FIELD_HEIGHT_CLASSES: Record<Size, string> = {
  xs: "h-7 py-0",
  sm: "h-8 py-0",
  md: "h-10 py-0",
  lg: "h-11 py-0",
  xl: "h-12 py-0",
  "2xl": "h-14 py-0",
  "3xl": "h-16 py-0",
};

/** How a form field is painted, for every field's `variant`: `outline`, then `soft`. */
export const FIELD_VARIANTS = ["outline", "soft"] as const;
/** A field's `variant`: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
export type FieldVariant = (typeof FIELD_VARIANTS)[number];

/* The bottom line stays because the tint alone is too faint to show where the field is
   (1.4.11). Focus and an error bring the whole border back. */
/**
 * The classes for each field `variant`, on a native control. `outline` is empty, since
 * the forms stylesheet draws it.
 */
export const FIELD_VARIANT_CLASSES: Record<FieldVariant, string> = {
  outline: "",
  soft: "rounded-b-none bg-neutral-soft placeholder:text-muted not-focus:not-aria-invalid:border-x-transparent not-focus:not-aria-invalid:border-t-transparent [&[readonly]]:bg-bg-subtle",
};

/** The same two looks for a frame that holds a bare control, such as InputGroup's, read from the control inside it. */
export const FIELD_FRAME_VARIANT_CLASSES: Record<FieldVariant, string> = {
  outline: "",
  soft: "rounded-b-none bg-neutral-soft [&_input]:placeholder:text-muted not-focus-within:not-has-aria-invalid:border-x-transparent not-focus-within:not-has-aria-invalid:border-t-transparent",
};

/** A text field's padding and text size at each size step, shared by Input, PasswordInput, SearchInput and InputGroup. */
export const FIELD_TEXT_CLASSES: Record<Size, string> = {
  xs: "px-2.5 text-xs",
  sm: "px-3 text-sm",
  md: "px-3.5 text-control",
  lg: "px-4 text-base",
  xl: "px-4 text-base",
  "2xl": "px-5 text-lg",
  "3xl": "px-6 text-xl",
};

/** A field's label text size at each size, for the label above Input, Select, Field and the rest. */
export const FIELD_LABEL_CLASSES: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

/** A field's helper text size at each size, for the description and error under it. */
export const FIELD_HELPER_CLASSES: Record<Size, string> = {
  xs: "text-2xs",
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
  xl: "text-sm",
  "2xl": "text-base",
  "3xl": "text-lg",
};

/** The IconButton size for a button inside a field at each size step, such as a reveal or clear button. */
export const FIELD_BUTTON_SIZE_FOR: Record<Size, Size> = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "md",
  "2xl": "md",
  "3xl": "lg",
};

/** Every `variant` a Button or IconButton takes, from the most to the least prominent. */
export const INTERACTIVE_VARIANTS = [
  "solid",
  "surface",
  "soft",
  "outline",
  "ghost",
  "link",
] as const;
/** A value of an interactive `variant`: how much a control stands out, from `solid` down to `link`. */
export type InteractiveVariant = (typeof INTERACTIVE_VARIANTS)[number];

/** Every `elevation` a surface takes: `none`, then your theme's shadow ramp from the flattest to the deepest. */
export const ELEVATION_STEPS = ["none", "1", "2", "3", "4"] as const;
/** A value of `elevation`: `none` adds no shadow, and `1` to `4` add a shadow from your theme's ramp. */
export type Elevation = (typeof ELEVATION_STEPS)[number];
/** The shadow class for each `elevation`. */
export const ELEVATION_CLASSES: Record<Elevation, string> = {
  none: "shadow-none",
  "1": "shadow-1",
  "2": "shadow-2",
  "3": "shadow-3",
  "4": "shadow-4",
};

/** Which way a list is sorted: `asc` for ascending, `desc` for descending. */
export const SORT_DIRECTIONS = ["asc", "desc"] as const;
/** A value of a sort's `direction`: `asc` or `desc`. */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

/** A sort: the column or field the list is sorted by, and its direction. DataTable, ListFilterMenu and `useListControls` take and report this shape. */
export interface Sort {
  /** The column's id, or the sort option's `value` the list is sorted by. */
  columnId: string;
  /** Which way the list is sorted. */
  direction: SortDirection;
}

/** One choice in a list of options: in Select, a filter or a sort menu. */
export interface SelectOption {
  /** The value `onValueChange` reports and a form submits. Unique within the list. */
  value: string;
  /** What the option shows, in the list and in the field once chosen. Typing a letter matches its text. */
  label: ReactNode;
  /** The option's text, for typing to find it and for the hidden native option, when `label` holds more than text, such as a flag beside a country. */
  textValue?: string;
  /** A second line under the label, saying what choosing this option means. */
  description?: ReactNode;
  /** Keeps the option in the list but stops it being chosen; the keyboard steps over it. */
  disabled?: boolean;
  /** An icon before the label in the list. Size it in `em` so it follows the text, and give it `aria-hidden`. */
  icon?: ReactNode;
  /** How many results choosing this option would show, beside its label in a filter menu. */
  count?: number;
}

/** Options under a heading, as `optgroup` groups them in a native select. */
export interface SelectOptionGroup {
  /** The group's heading, which also names the group for screen readers. */
  label: ReactNode;
  /** The options under the heading. */
  options: SelectOption[];
}

/** How assertively a screen reader interrupts when something appears, quietest first. */
export const LIVE_LEVELS = ["off", "polite", "assertive"] as const;
/** How a message announces itself: `off`, `polite` or `assertive`. */
export type LiveLevel = (typeof LIVE_LEVELS)[number];

/**
 * The ARIA role for each live level: `polite` is `status`, which waits for a pause, and
 * `assertive` is `alert`, which interrupts. `off` adds no role, the right choice for a
 * message already on the page when it loads, since a live region only announces changes.
 */
export const LIVE_ROLES: Record<LiveLevel, "alert" | "status" | undefined> = {
  off: undefined,
  polite: "status",
  assertive: "alert",
};

/** The surface every overlay panel is drawn on. */
export const PANEL = "border border-border bg-surface-raised shadow-3";

/**
 * The steps an overlay panel's width takes: the size ladder, shared by AlertDialog, Modal and
 * Drawer, so a word means one width on each.
 */
/* A panel that takes the whole viewport isn't on this ladder: that's a takeover, which
   only the side panel offers. */
export const PANEL_WIDTHS = SIZES;
/** A step on the panel width ladder, from `xs` to `3xl`. */
export type PanelWidth = Size;

/**
 * The `max-w-*` class for each panel width step. The steps climb faster than the type
 * ladder, because a panel one step wider needs to look wider.
 */
/* Widths, not a size: the type and padding inside a panel are its own `size`, so a wide
   panel can still hold ordinary text. */
export const PANEL_WIDTH_CLASSES: Record<PanelWidth, string> = {
  xs: "max-w-xs",
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  "2xl": "max-w-4xl",
  "3xl": "max-w-6xl",
};

/** The scrim behind a modal. `::backdrop` is the platform's own element. */
export const SCRIM = "backdrop:bg-overlay";

/** The ways a passive surface, such as a badge, an alert or a card, is painted, in the docs' order. */
export const PASSIVE_VARIANTS = ["solid", "soft", "outline"] as const;
/** How a passive surface is painted: `solid`, `soft` or `outline`. */
export type PassiveVariant = (typeof PASSIVE_VARIANTS)[number];

/**
 * A tone painted as a solid fill: its own color, with the text color that stays
 * legible on top. Shared by every component with a `solid` variant.
 */
export const SOLID_TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-accent text-on-accent",
  secondary: "bg-secondary text-on-secondary",
  neutral: "bg-neutral-tone text-on-neutral",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  danger: "bg-danger text-on-danger",
  info: "bg-info text-on-info",
};

/*
 * Three tone matrices, `variant` by `tone` to classes. Pick by what the component is,
 * since a tone paints each one differently. If none of the three fits, keep a local map
 * and say why in a comment.
 */

/**
 * The classes for each `variant` and `tone`, for something that *is* the tone, such as a
 * badge, a tag or an icon tile. A brand tone tints the words as well as the fill.
 */
export const LABEL_TONE_CLASSES: Record<
  PassiveVariant,
  Record<Tone, string>
> = {
  solid: SOLID_TONE_CLASSES,
  soft: {
    primary: "bg-accent-soft text-accent-text",
    secondary: "bg-secondary-soft text-secondary-text",
    neutral: "bg-neutral-soft text-text",
    success: "bg-success-soft text-success-text",
    warning: "bg-warning-soft text-warning-text",
    danger: "bg-danger-soft text-danger-text",
    info: "bg-info-soft text-info-text",
  },
  outline: {
    primary: "border border-accent text-accent-text",
    secondary: "border border-secondary text-secondary-text",
    neutral: "border border-border-strong text-text",
    success: "border border-success text-success-text",
    warning: "border border-warning-border text-warning-text",
    danger: "border border-danger text-danger-text",
    info: "border border-info text-info-text",
  },
};

/** The `surface` look for a label, such as a Badge or a Tag: the `soft` tint with a border in the tone. */
export const LABEL_SURFACE_TONE_CLASSES: Record<Tone, string> = {
  primary: "border border-accent bg-accent-soft text-accent-text",
  secondary: "border border-secondary bg-secondary-soft text-secondary-text",
  neutral: "border border-border-strong bg-neutral-soft text-text",
  success: "border border-success bg-success-soft text-success-text",
  warning: "border border-warning-border bg-warning-soft text-warning-text",
  danger: "border border-danger bg-danger-soft text-danger-text",
  info: "border border-info bg-info-soft text-info-text",
};

/**
 * The classes for each `variant` and `tone`, for something that *carries* a tone, such
 * as an alert. Status tones tint the words; brand tones leave them in the body color,
 * so a long message stays readable.
 */
export const MESSAGE_TONE_CLASSES: Record<
  PassiveVariant,
  Record<Tone, string>
> = {
  solid: SOLID_TONE_CLASSES,
  soft: {
    primary: "bg-accent-soft text-text",
    secondary: "bg-secondary-soft text-text",
    neutral: "bg-neutral-soft text-text",
    success: "bg-success-soft text-success-text",
    warning: "bg-warning-soft text-warning-text",
    danger: "bg-danger-soft text-danger-text",
    info: "bg-info-soft text-info-text",
  },
  outline: {
    primary: "border border-accent text-text",
    secondary: "border border-secondary text-text",
    neutral: "border border-border-strong text-text",
    success: "border border-success text-success-text",
    warning: "border border-warning-border text-warning-text",
    danger: "border border-danger text-danger-text",
    info: "border border-info text-info-text",
  },
};

/**
 * The classes for each `variant` and `tone`, for something the tone sits behind, such
 * as a banner. The content keeps the body color in every tone but a `soft` status tone,
 * because it's yours; `outline` fills with the surface, and `neutral` uses the card tokens.
 */
export const SURFACE_TONE_CLASSES: Record<
  PassiveVariant,
  Record<Tone, string>
> = {
  solid: SOLID_TONE_CLASSES,
  soft: {
    primary: "bg-accent-soft text-text",
    secondary: "bg-secondary-soft text-text",
    neutral: "card-surface text-text",
    success: "bg-success-soft text-success-text",
    warning: "bg-warning-soft text-warning-text",
    danger: "bg-danger-soft text-danger-text",
    info: "bg-info-soft text-info-text",
  },
  /* Filled with the surface, so an outline card on a tinted page reads as a card
	   rather than a rule drawn around its content. */
  outline: {
    primary: "border border-accent bg-surface text-text",
    secondary: "border border-secondary bg-surface text-text",
    neutral: "border border-card-border bg-surface text-text",
    success: "border border-success bg-surface text-text",
    warning: "border border-warning-border bg-surface text-text",
    danger: "border border-danger bg-surface text-text",
    info: "border border-info bg-surface text-text",
  },
};

/**
 * The tone as a plain fill, for a dot or a track with no text of its own. Warning fills
 * with its text color: the yellow can't reach 3:1 against a light track or page.
 */
export const FILL_TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-accent",
  secondary: "bg-secondary",
  neutral: "bg-neutral-tone",
  success: "bg-success",
  warning: "bg-warning-text",
  danger: "bg-danger",
  info: "bg-info",
};

/**
 * A slider's track height and thumb size per step, set as variables on its root: Slider's
 * native range reads them in forms.css, RangeSlider's drawn track and thumbs in classes.
 */
export const SLIDER_SIZE_CLASSES: Record<Size, string> = {
  xs: "[--slider-track:calc(var(--spacing)*1)] [--slider-thumb:calc(var(--spacing)*3.5)]",
  sm: "[--slider-track:calc(var(--spacing)*1)] [--slider-thumb:calc(var(--spacing)*4)]",
  md: "[--slider-track:calc(var(--spacing)*1.5)] [--slider-thumb:calc(var(--spacing)*5)]",
  lg: "[--slider-track:calc(var(--spacing)*2)] [--slider-thumb:calc(var(--spacing)*5)]",
  xl: "[--slider-track:calc(var(--spacing)*2)] [--slider-thumb:calc(var(--spacing)*6)]",
  "2xl":
    "[--slider-track:calc(var(--spacing)*2.5)] [--slider-thumb:calc(var(--spacing)*7)]",
  "3xl":
    "[--slider-track:calc(var(--spacing)*3)] [--slider-thumb:calc(var(--spacing)*8)]",
};

/**
 * The tone handed to a native control through `accent-color`, which is how a real
 * checkbox or radio is colored without redrawing it.
 */
export const ACCENT_TONE_CLASSES: Record<BrandTone, string> = {
  primary: "accent-accent",
  secondary: "accent-secondary",
  neutral: "accent-neutral-tone",
};

/** The kinds of link: `plain` adds no classes, and `underline` is for a link in running text. */
export const LINK_VARIANTS = ["plain", "underline"] as const;
/** A link variant: `plain` or `underline`. */
export type LinkVariant = (typeof LINK_VARIANTS)[number];

/* `plain` is Link's default because the components that render it pass their own complete
   className: a styled default would underline every link-shaped Button. It is also why
   base resets anchors: a link inside a button must look like a button. */
/* The current page reads as where you are, not somewhere to go: heading color and weight, so it
   isn't marked by color alone (1.4.1). */
const CURRENT_PAGE =
  "aria-[current=page]:font-semibold aria-[current=page]:text-heading aria-[current=page]:no-underline";

/** The classes for each link variant. A link with `aria-current="page"` drops its link color and underline. */
export const LINK_VARIANT_CLASSES: Record<LinkVariant, string> = {
  plain: "",
  underline: `text-link underline decoration-link/40 underline-offset-2 transition-colors hover:text-link-hover hover:decoration-2 hover:decoration-link-hover ${CURRENT_PAGE}`,
};
