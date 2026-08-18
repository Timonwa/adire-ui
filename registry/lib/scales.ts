/**
 * Every vocabulary the components share: what each prop word means in classes.
 *
 * This is the file to edit to restyle the library as a whole. Change `RADII.md` here
 * and every component's `radius="md"` follows; change `GAP.lg` and every collection
 * that spaces its items by `lg` follows. Nothing needs touching component by
 * component.
 *
 * Three layers, and this is the middle one:
 *
 *   1. `styles/themes/*.css`  — the values: colours, radii, durations, as CSS tokens
 *   2. this file              — which token each prop word maps to, as classes
 *   3. the components         — which of those words they accept
 *
 * So a new brand colour is layer 1, a squarer look across the library is layer 2, and
 * a component that should refuse `pill` is layer 3.
 *
 * The maps are TypeScript rather than CSS because Tailwind compiles the classes it
 * finds in source: a class name has to appear here as a literal string to exist at
 * all. Build one with a template string and it silently produces no CSS.
 *
 * To let a component take fewer values, narrow its prop rather than writing a second
 * map — `Exclude<Radius, "pill" | "full">` keeps one vocabulary and makes the
 * unwanted value a type error.
 */

/** The size ladder every sized component answers to, smallest first. */
export const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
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
 * The rounding ladder, squarest first. The array is the ladder's order and the record
 * below is what each step means in classes — a story or a doc that has to show every
 * step reads this rather than writing the list out again.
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
	"pill",
] as const;
export type Radius = (typeof RADIUS_STEPS)[number];

/**
 * `full` is a circle, `pill` is a stadium — the difference matters on anything wider
 * than it is tall, which is why both exist.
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
	pill: "rounded-pill",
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
 * Both spellings dim, because both mean unavailable to the reader. Only the real
 * attribute drops the pointer: a control marked `aria-disabled` — a button mid-request
 * — has to stay focusable and hoverable, and swallows the activation in JavaScript
 * instead.
 */
export const DISABLED =
	"disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50";

/**
 * Text size per size step, in two ladders — pick by what a size step should buy.
 *
 * `TEXT` grows the text with the step, for components read one at a time: fields,
 * menus, messages. A Select and a Dropdown at `md` read the same because both use it.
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
 * The height of a form control at each size step. Input, Select and Dropdown all read
 * it, which is what makes them line up in one row — so change a height here and the
 * whole row keeps matching. Horizontal padding is each component's own, since a
 * select needs room for its chevron and an input does not.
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
export const PANEL = "border border-border bg-surface-raised shadow-lg";

/** The scrim behind a modal. `::backdrop` is the platform's own element. */
export const SCRIM = "backdrop:bg-overlay";

/** How a passive surface is painted — the three ways, in the docs' order. */
export const PASSIVE_VARIANTS = ["solid", "soft", "outline"] as const;
export type PassiveVariant = (typeof PASSIVE_VARIANTS)[number];

/**
 * A tone painted as a solid fill: its own colour, with the text colour that stays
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
 * the words; brand tones leave them body-coloured, so a long message stays readable.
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
		primary: "bg-accent-soft text-accent-strong",
		secondary: "bg-secondary-soft text-secondary-strong",
		neutral: "bg-neutral-soft text-text",
		success: "bg-success-soft text-success-text",
		warning: "bg-warning-soft text-warning-text",
		danger: "bg-danger-soft text-danger-text",
		info: "bg-info-soft text-info-text",
	},
	outline: {
		primary: "border border-accent text-accent-strong",
		secondary: "border border-secondary text-secondary-strong",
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
	outline: {
		primary: "border border-accent text-text",
		secondary: "border border-secondary text-text",
		neutral: "border border-card-border text-text",
		success: "border border-success text-text",
		warning: "border border-warning-border text-text",
		danger: "border border-danger text-text",
		info: "border border-info text-text",
	},
};

/** The tone as a plain fill, for a dot or a track with no text of its own. */
export const FILL_TONES: Record<Tone, string> = {
	primary: "bg-accent",
	secondary: "bg-secondary",
	neutral: "bg-neutral-tone",
	success: "bg-success",
	warning: "bg-warning",
	danger: "bg-danger",
	info: "bg-info",
};

/**
 * The tone handed to a native control through `accent-color`, which is how a real
 * checkbox or radio is coloured without redrawing it.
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
