export type ThemeMode = "light" | "dark" | "system";

export interface ThemeScriptProps {
	/** Used when nothing is stored yet — "system" follows the OS setting. */
	defaultMode?: ThemeMode;
	/** localStorage key holding the user's choice. */
	storageKey?: string;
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
}: ThemeScriptProps) {
	/* Inlined and self-invoking: it must run synchronously during parse. */
	const script = `(function(){try{var s=localStorage.getItem(${JSON.stringify(storageKey)});var d=${JSON.stringify(defaultMode)};var m=s||d;if(m==="system"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",m)}catch(e){document.documentElement.setAttribute("data-theme","light")}})()`;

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
