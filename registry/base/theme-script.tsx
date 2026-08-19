export type ThemeMode = "light" | "dark" | "system";

/** localStorage key for the mode. Prefixed so it can't collide with next-themes. */
const MODE_KEY = "adire-mode";
/** localStorage key for the theme, in an app that installed more than one. */
const THEME_KEY = "adire-theme";

export interface ThemeScriptProps {
	/** Used when nothing is stored yet — "system" follows the OS setting. */
	defaultMode?: ThemeMode;
	modeStorageKey?: string;
	/**
	 * Set only in an app that installed more than one theme: it adds a second
	 * lookup that restores [data-theme] before first paint. One-theme apps leave
	 * it off and get a smaller script.
	 */
	themeStorageKey?: string;
}

/**
 * Sets [data-mode] on <html> BEFORE first paint, so a dark-mode visitor never
 * sees a white flash. Render it in <head> (Next.js: in the root layout) —
 * anything that runs after hydration is already too late.
 *
 * The toggle itself is app state; this only resolves the initial value.
 */
export function ThemeScript({
	defaultMode = "system",
	modeStorageKey = MODE_KEY,
	themeStorageKey,
}: ThemeScriptProps) {
	const restoreTheme = themeStorageKey
		? `var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(t){e.setAttribute("data-theme",t)}`
		: "";

	/* Inlined and self-invoking: it must run synchronously during parse. */
	const script = `(function(){var e=document.documentElement;try{var s=localStorage.getItem(${JSON.stringify(modeStorageKey)});var d=${JSON.stringify(defaultMode)};var m=s||d;if(m==="system"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}e.setAttribute("data-mode",m);${restoreTheme}}catch(x){e.setAttribute("data-mode","light")}})()`;

	// biome-ignore lint/security/noDangerouslySetInnerHtml: inline script by design
	return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/**
 * Applies and persists a mode at runtime — pair it with your toggle UI.
 * Returns the resolved mode ("system" becomes light or dark).
 */
export function applyMode(
	mode: ThemeMode,
	storageKey = MODE_KEY,
): "light" | "dark" {
	const resolved =
		mode === "system"
			? window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light"
			: mode;
	document.documentElement.setAttribute("data-mode", resolved);
	try {
		localStorage.setItem(storageKey, mode);
	} catch {
		/* Private browsing or blocked storage — the attribute still applied. */
	}
	return resolved;
}

/**
 * Switches the whole app to another installed theme and remembers it. A null name
 * removes the attribute, falling back to whichever theme claims `:root`.
 *
 * Mode and theme are separate choices: this leaves light or dark alone.
 */
export function applyTheme(theme: string | null, storageKey = THEME_KEY): void {
	const root = document.documentElement;
	if (theme) root.setAttribute("data-theme", theme);
	else root.removeAttribute("data-theme");
	try {
		if (theme) localStorage.setItem(storageKey, theme);
		else localStorage.removeItem(storageKey);
	} catch {
		/* Private browsing or blocked storage — the attribute still applied. */
	}
}
