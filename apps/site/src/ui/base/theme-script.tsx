export type ThemeMode = "light" | "dark" | "system";

/** localStorage key for the mode. Namespaced because "theme" is a name anything
    in a host app might take — another library, or the app's own code. Override it
    with `storageKey` when two apps share an origin and must not share a choice. */
export const MODE_KEY = "adire-mode";

export interface ThemeScriptProps {
  /** Used when nothing is stored yet — "system" follows the OS setting. */
  defaultMode?: ThemeMode;
  /**
   * The choice, when the server already knows it (from a cookie or the reader's
   * account). Stored values are then ignored; "system" still resolves here.
   */
  mode?: ThemeMode;
  storageKey?: string;
  /** For a strict Content-Security-Policy that only runs inline scripts carrying it. */
  nonce?: string;
}

const DARK_QUERY = "(prefers-color-scheme: dark)";

/* JSON inside a <script>: `<` could close the tag early ("</script>"), and U+2028/2029
   end a line in older JavaScript parsers. */
function toInlineScriptJson(value: unknown) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Sets [data-mode] and color-scheme on <html> BEFORE first paint, so a dark-mode
 * visitor never sees a white flash, and native scrollbars and form controls match.
 * Render it in <head> — anything that runs after hydration is already too late. In a
 * client-only app, React renders after the first paint, so inline this script in
 * index.html's <head> instead.
 *
 * The toggle itself is app state; this only resolves the initial value.
 */
export function ThemeScript({
  defaultMode = "system",
  mode,
  storageKey = MODE_KEY,
  nonce,
}: ThemeScriptProps) {
  /* Inlined and self-invoking: it must run synchronously during parse. A stored value
	   that isn't a mode falls back to the default rather than landing in the attribute. */
  const readStored = mode
    ? ""
    : `try{var s=localStorage.getItem(${toInlineScriptJson(storageKey)});if(s==="light"||s==="dark"||s==="system")m=s}catch(x){}`;
  const script = `(function(){var e=document.documentElement,d=${toInlineScriptJson(mode ?? defaultMode)},m=d;${readStored}if(m==="system")m=window.matchMedia&&matchMedia(${toInlineScriptJson(DARK_QUERY)}).matches?"dark":"light";e.setAttribute("data-mode",m);e.style.colorScheme=m})()`;

  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: inline script by design
    <script nonce={nonce} dangerouslySetInnerHTML={{ __html: script }} />
  );
}

/* With storage blocked, a choice lives here for the page's life, so the toggle still
   shows what the reader picked. */
const unsavedModes = new Map<string, ThemeMode>();

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/** The stored choice, or `fallback` when nothing valid is stored. */
export function readStoredMode(
  storageKey = MODE_KEY,
  fallback: ThemeMode = "system",
): ThemeMode {
  /* A choice storage refused is newer than anything storage still holds (a full quota
     refuses writes but still reads), so it wins, as in @timonwa/react-hooks. */
  const unsaved = unsavedModes.get(storageKey);
  if (unsaved) return unsaved;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (isThemeMode(stored)) return stored;
  } catch {
    /* Blocked storage: nothing stored to read. */
  }
  return fallback;
}

/** The OS preference, or light where the browser can't say (old webviews, jsdom). */
export function readSystemMode(): "light" | "dark" {
  return typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
    ? "dark"
    : "light";
}

/** Sets the resolved mode on <html>: the attribute the stylesheets read, and color-scheme. */
export function reflectMode(resolved: "light" | "dark") {
  const root = document.documentElement;
  root.setAttribute("data-mode", resolved);
  root.style.colorScheme = resolved;
}

/**
 * Applies and persists a mode at runtime — pair it with your toggle UI.
 * Returns the resolved mode ("system" becomes light or dark).
 */
export function applyMode(
  mode: ThemeMode,
  storageKey = MODE_KEY,
): "light" | "dark" {
  const resolved = mode === "system" ? readSystemMode() : mode;
  reflectMode(resolved);
  try {
    localStorage.setItem(storageKey, mode);
    unsavedModes.delete(storageKey);
  } catch {
    unsavedModes.set(storageKey, mode);
  }
  return resolved;
}
