export type ThemeMode = "light" | "dark" | "system";

export interface ThemeScriptProps {
	/** Used when nothing is stored yet — "system" follows the OS setting. */
	defaultMode?: ThemeMode;
	/** localStorage key holding the user's choice. */
	storageKey?: string;
	/**
	 * localStorage key holding the chosen theme, for an app that installed more than
	 * one. Reads it into [data-brand] before first paint, the same as the mode.
	 */
	brandStorageKey?: string;
}

/**
 * Sets [data-theme] on <html> BEFORE first paint, so a dark-mode visitor never
 * sees a white flash. Render it in <head> (Next.js: in the root layout) —
 * anything that runs after hydration is already too late.
 *
 * The theme toggle itself is app state; this only resolves the initial value.
 */
export function ThemeScript({
	defaultMode = "system",
	storageKey = "theme",
	brandStorageKey = "brand",
}: ThemeScriptProps) {
	/* Inlined and self-invoking: it must run synchronously during parse. */
	const script = `(function(){var e=document.documentElement;try{var s=localStorage.getItem(${JSON.stringify(storageKey)});var d=${JSON.stringify(defaultMode)};var m=s||d;if(m==="system"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}e.setAttribute("data-theme",m);var b=localStorage.getItem(${JSON.stringify(brandStorageKey)});if(b){e.setAttribute("data-brand",b)}}catch(x){e.setAttribute("data-theme","light")}})()`;

	// biome-ignore lint/security/noDangerouslySetInnerHtml: inline script by design
	return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/**
 * Applies and persists a mode at runtime — pair it with your toggle UI.
 * Returns the resolved mode ("system" becomes light or dark).
 */
export function applyThemeMode(
	mode: ThemeMode,
	storageKey = "theme",
): "light" | "dark" {
	const resolved =
		mode === "system"
			? window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light"
			: mode;
	document.documentElement.setAttribute("data-theme", resolved);
	try {
		localStorage.setItem(storageKey, mode);
	} catch {
		/* Private browsing or blocked storage — the attribute still applied. */
	}
	return resolved;
}

/**
 * Switches the whole app to another installed theme and remembers it. Needs that
 * theme's alternate file imported (`styles/themes/alt/<name>.css`); the primary
 * theme is whichever one owns `:root`, and is what a null name returns to.
 *
 * Mode and theme are separate choices: this leaves light or dark alone.
 */
export function applyBrand(brand: string | null, storageKey = "brand"): void {
	const root = document.documentElement;
	if (brand) root.setAttribute("data-brand", brand);
	else root.removeAttribute("data-brand");
	try {
		if (brand) localStorage.setItem(storageKey, brand);
		else localStorage.removeItem(storageKey);
	} catch {
		/* Private browsing or blocked storage — the attribute still applied. */
	}
}
