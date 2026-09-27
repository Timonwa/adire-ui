export type ThemeMode = "light" | "dark" | "system";

/** localStorage key for the mode. Namespaced because "theme" is a name anything
    in a host app might take — another library, or the app's own code. Override it
    with `storageKey` when two apps share an origin and must not share a choice. */
export const MODE_KEY = "adire-mode";

export interface ThemeScriptProps {
	/** Used when nothing is stored yet — "system" follows the OS setting. */
	defaultMode?: ThemeMode;
	storageKey?: string;
}

/**
 * Sets [data-mode] on <html> BEFORE first paint, so a dark-mode visitor never
 * sees a white flash. Render it in <head> — anything that runs after hydration
 * is already too late. In a client-only app, React renders after the first paint,
 * so inline this script in index.html's <head> instead.
 *
 * The toggle itself is app state; this only resolves the initial value.
 */
export function ThemeScript({
	defaultMode = "system",
	storageKey = MODE_KEY,
}: ThemeScriptProps) {
	/* Inlined and self-invoking: it must run synchronously during parse. */
	const script = `(function(){var e=document.documentElement;try{var s=localStorage.getItem(${JSON.stringify(storageKey)});var d=${JSON.stringify(defaultMode)};var m=s||d;if(m==="system"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}e.setAttribute("data-mode",m)}catch(x){e.setAttribute("data-mode","light")}})()`;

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
