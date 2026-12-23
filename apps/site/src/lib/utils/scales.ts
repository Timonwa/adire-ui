export const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const; // The size ladder, smallest first.

/* The shadcn CLI drops every comment above a file's first line of code, so the
   file opens with SIZES and its explanation follows. */

/**
 * Every vocabulary the components share: what each prop word means in classes.
 *
 * Edit here to change which token a word points at: send `RADII.md` to a larger step
 * and every component's `radius="md"` follows; send `GAP.lg` somewhere else and every
 * collection spaced by `lg` follows. To change what the steps are *worth* — rounder,
 * denser, larger type — edit the theme instead; that is a look, not a vocabulary.
 *
 * Three layers, and this is the middle one:
 *
 *   1. `styles/themes/*.css`  — what the look is worth: the palette, the radius scale,
 *                               the density multiplier, the type scale, fonts, depth
 *   2. this file              — which token each prop word maps to, as classes
 *   3. the components         — which of those words they accept
 *
 * A new brand color is layer 1, and so is a squarer or denser look. Layer 2 names the
 * step `md`; layer 1 sets what `md` is worth. A component that should refuse `full` is
 * layer 3.
 *
 * The maps are TypeScript rather than CSS because Tailwind compiles the classes it
 * finds in source: a class name has to appear here as a literal string to exist at
 * all. Build one with a template string and it silently produces no CSS.
 *
 * To let a component take fewer values, narrow its prop rather than writing a second
 * map — `Exclude<Radius, "full">` keeps one vocabulary and makes the unwanted value a
 * type error.
 */
export type Size = (typeof SIZES)[number];

/** Tone families, in the order they appear in the docs. */
export const TONES = [
  "primary",
  "secondary",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export type Tone = (typeof TONES)[number];

/**
 * The fixed decorative palette (--color-tint-*): for picking a color that means
 * nothing but "this one, not that one" — a label, a folder, a calendar. Apart from
 * `TONES`, which carry meaning and must not be chosen for decoration.
 *
 * Store the `key`. It is stable, readable in a database and survives a re-theme;
 * `token` is what it paints with, and the labels name the hue because the tint
 * values hold across themes.
 */
export const SWATCHES = [
  { key: "light-gray", token: "var(--color-tint-1)", label: "Light gray" },
  { key: "gray", token: "var(--color-tint-2)", label: "Gray" },
  { key: "brown", token: "var(--color-tint-3)", label: "Brown" },
  { key: "orange", token: "var(--color-tint-4)", label: "Orange" },
  { key: "amber", token: "var(--color-tint-5)", label: "Amber" },
  { key: "green", token: "var(--color-tint-6)", label: "Green" },
  { key: "teal", token: "var(--color-tint-7)", label: "Teal" },
  { key: "blue", token: "var(--color-tint-8)", label: "Blue" },
  { key: "purple", token: "var(--color-tint-9)", label: "Purple" },
  { key: "pink", token: "var(--color-tint-10)", label: "Pink" },
  { key: "red", token: "var(--color-tint-11)", label: "Red" },
] as const;

export type SwatchKey = (typeof SWATCHES)[number]["key"];
export type SwatchToken = (typeof SWATCHES)[number]["token"];

export const SWATCH_TOKENS = Object.fromEntries(
  SWATCHES.map((swatch) => [swatch.key, swatch.token]),
) as Record<SwatchKey, SwatchToken>;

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
export type Radius = (typeof RADIUS_STEPS)[number];

/**
 * `none` through `3xl` are steps on the theme's ladder, so a rounder or squarer theme
 * moves them. `full` is a shape rather than a step: an infinite radius, which CSS
 * clamps to a stadium on a box wider than it is tall and a circle on a square one.
 * Every theme renders it the same, because there is no number in it to change.
 *
 * A default belongs on the ladder. Reach for `full` only where the shape carries
 * meaning — a switch's travelling thumb, an avatar, a dot.
 */
export const RADII: Record<Radius, string> = {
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

/**
 * Space between items in a collection, as numbers. Some layouts are measured in
 * JavaScript rather than laid out by CSS — a justified photo grid computes its rows
 * in pixels — and those read this ladder, while CSS layouts read `GAP` below. Edit
 * both together, or the two kinds of layout stop matching.
 */
export const GAPS = ["none", ...SIZES] as const;
export type Gap = (typeof GAPS)[number];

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

/** The same ladder as classes, for layouts CSS handles. Keep it in step with `GAP_PX`. */
export const GAP: Record<Gap, string> = {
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
 * Text size per size step, in two ladders — pick by what a size step should buy.
 *
 * `TEXT` grows the text with the step, for components read one at a time: fields,
 * menus, messages. A NativeSelect and a Select at `md` read the same because both use it.
 *
 * `TEXT_DENSE` holds the text back, for components that show a lot at once: tables,
 * breadcrumbs, rows of pages. A step there buys density instead of room.
 */
export const TEXT: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

export const TEXT_DENSE: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

/**
 * The height of a form control at each size step. Input, NativeSelect and Select all read
 * it, which is what makes them line up in one row — so change a height here and the
 * whole row keeps matching. Text fields share FIELD_TEXT below; a select adds room
 * for its chevron on top.
 */
export const FIELD_HEIGHT: Record<Size, string> = {
  xs: "h-7 py-0",
  sm: "h-8 py-0",
  md: "h-10 py-0",
  lg: "h-11 py-0",
  xl: "h-12 py-0",
  "2xl": "h-14 py-0",
  "3xl": "h-16 py-0",
};

/** A text field's padding and type at each step — Input, PasswordInput, SearchInput and InputSelect share it. */
export const FIELD_TEXT: Record<Size, string> = {
  xs: "px-2.5 text-xs",
  sm: "px-3 text-sm",
  md: "px-3.5 text-control",
  lg: "px-4 text-base",
  xl: "px-4 text-base",
  "2xl": "px-5 text-lg",
  "3xl": "px-6 text-xl",
};

/** The IconButton size for a control inside a field of each size — a reveal or clear button. */
export const FIELD_BUTTON_SIZES: Record<Size, Size> = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "md",
  "2xl": "md",
  "3xl": "lg",
};

/** How assertively a screen reader interrupts when something appears, quietest first. */
export const LIVE_LEVELS = ["off", "polite", "assertive"] as const;
export type Live = (typeof LIVE_LEVELS)[number];

/**
 * The ARIA role that makes a message announce itself. `polite` waits for a pause,
 * `assertive` interrupts, and `off` adds no role at all — the right choice for
 * anything already on the page when it loads, since a live region only announces
 * changes made after it exists.
 */
export const LIVE_ROLES: Record<Live, "alert" | "status" | undefined> = {
  off: undefined,
  polite: "status",
  assertive: "alert",
};

/** The surface every overlay panel is drawn on. */
export const PANEL = "border border-border bg-surface-raised shadow-3";

/**
 * How wide an overlay panel may get: the same ladder on dialog, modal and side panel, so
 * the word means one thing. A panel that takes the whole viewport is not on this ladder —
 * that is a takeover, and only the side panel offers one.
 */
export const PANEL_WIDTHS = SIZES;
export type PanelWidth = Size;

/**
 * Widths, not a size: the type and padding inside a panel are its own `size`, so a wide
 * panel can still hold ordinary text. Steps climb faster than the type ladder does,
 * because a panel that is one step wider needs to be noticeably wider.
 */
export const PANEL_WIDTH: Record<PanelWidth, string> = {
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

/** How a passive surface is painted — the three ways, in the docs' order. */
export const PASSIVE_VARIANTS = ["solid", "soft", "outline"] as const;
export type PassiveVariant = (typeof PASSIVE_VARIANTS)[number];

/**
 * A tone painted as a solid fill: its own color, with the text color that stays
 * legible on top. Shared by every component with a `solid` variant.
 */
export const SOLID_TONES: Record<Tone, string> = {
  primary: "bg-accent text-on-accent",
  secondary: "bg-secondary text-on-secondary",
  neutral: "bg-neutral-tone text-on-neutral",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  danger: "bg-danger text-on-danger",
  info: "bg-info text-on-info",
};

/**
 * Three tone matrices — `variant` × `tone` → classes. Pick by what the component is,
 * since a tone paints each one differently:
 *
 * `LABEL_TONES` for something that *is* the tone — a badge, a tag, an icon badge. A
 * brand tone tints the words as well as the fill.
 *
 * `MESSAGE_TONES` for something that *carries* a tone — an alert. Semantic tones tint
 * the words; brand tones leave them body-colored, so a long message stays readable.
 *
 * `SURFACE_TONES` for something the tone merely sits behind — a card. Words never
 * tint, because the content is the consumer's, and `neutral` uses the card tokens.
 *
 * Reach for the one that matches what the component is, and if none of the three fits,
 * that is the signal to keep a local map and say why in a comment.
 */

export const LABEL_TONES: Record<PassiveVariant, Record<Tone, string>> = {
  solid: SOLID_TONES,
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

export const MESSAGE_TONES: Record<PassiveVariant, Record<Tone, string>> = {
  solid: SOLID_TONES,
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

export const SURFACE_TONES: Record<PassiveVariant, Record<Tone, string>> = {
  solid: SOLID_TONES,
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
export const FILL_TONES: Record<Tone, string> = {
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
export const SLIDER_SIZES: Record<Size, string> = {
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
export const ACCENT_TONES: Record<Tone, string> = {
  primary: "accent-accent",
  secondary: "accent-secondary",
  neutral: "accent-neutral-tone",
  success: "accent-success",
  warning: "accent-warning",
  danger: "accent-danger",
  info: "accent-info",
};

/**
 * Ranked as a link, not as the palette: `primary` is how a link looks unless
 * you say otherwise, in the primary color; `secondary` is the alternative, in the
 * secondary color. Each reads its own theme token, so a theme can still re-point either.
 *
 * `none` is Link's default because the components that render it pass their own complete
 * className — a styled default would underline every link-shaped Button. It is
 * also why base resets anchors: a link inside a button must look like a button.
 * A link written in prose wants `primary`.
 */
export const LINK_VARIANTS = {
  none: "",
  primary:
    "text-link underline decoration-link/40 underline-offset-2 transition-colors hover:text-link-hover hover:decoration-2 hover:decoration-link-hover",
  secondary:
    "text-link-secondary underline decoration-link-secondary/40 underline-offset-2 transition-colors hover:text-link-secondary-hover hover:decoration-2 hover:decoration-link-secondary-hover",
} as const;

export type LinkVariant = keyof typeof LINK_VARIANTS;
