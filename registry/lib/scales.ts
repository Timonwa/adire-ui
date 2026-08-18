/**
 * The library's shared vocabularies, declared once.
 *
 * Every component used to carry its own copy of these maps, which is how `md` came
 * to mean a 16px gap in one component and 8px in another, and how five components
 * ended up offering a shortened list of radii. A vocabulary that is copied is a
 * vocabulary that drifts.
 *
 * They live in TypeScript rather than CSS because the *values* are already tokens
 * (`--radius-md`, Tailwind's spacing scale) — what is shared here is the mapping from
 * a prop's word to a class name, and Tailwind's compiler finds classes by reading
 * source, so those class names have to be literal strings in a file it scans.
 *
 * Narrow, do not fork: a component that should not offer `pill` types its prop as
 * `Exclude<Radius, "pill" | "full">` and still reads from the one map below.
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

export type Radius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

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
 * The gap ladder, in pixels — the single source for spacing between items in a
 * collection. Kept as numbers because the class list below is derived from them, so a
 * component that needs a number for a layout library (react-photo-album measures rows
 * in pixels) cannot disagree with a component that needs a class.
 */
export type Gap = "none" | Size;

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

/** The same ladder as Tailwind classes. Literal strings, so the compiler sees them. */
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
 * The focus ring, in one place. Thirteen components drew it against
 * `--border-focus` and three against `--accent` before this existed — nobody chose
 * that, it drifted, and a keyboard user is exactly who notices.
 */
export const FOCUS_RING =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus";

/** The same ring drawn inside the element, for anything flush with its container. */
export const FOCUS_RING_INSET =
	"focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus";

/**
 * How a disabled control reads: dimmed and no longer a pointer target, but still in
 * the accessibility tree, so a screen reader can say the thing exists and is off.
 */
export const DISABLED = "disabled:pointer-events-none disabled:opacity-50";

/**
 * Two text ladders, because there are two honest answers rather than one.
 *
 * `TEXT` is the default: a size step buys room, so text grows with it. Fields,
 * menus and messages use it, which is why a Select and a Dropdown at `md` read the
 * same.
 *
 * `TEXT_DENSE` is for anything that shows a lot at once — a table, a trail of
 * breadcrumbs, a row of pages. There a size step buys *density*, and the text holds
 * back so more of it fits.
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
 * Field heights, and the reason they are shared: this ladder is the promise that an
 * Input, a Select and a Dropdown at the same size sit flush in one form row. Kept by
 * hand in three files before this, which is a promise waiting to be broken. Padding
 * stays with each component, since a select needs room for its chevron and an input
 * does not.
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

/** How assertively a screen reader interrupts when something appears. */
export type Live = "off" | "polite" | "assertive";

/**
 * `off` really is nothing: an element that is already on the page at load announces
 * nothing useful as a live region, and marking it one is worse than leaving it plain.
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
