/** Every mode a reader can choose, in the order a toggle offers them. */
export const THEME_MODES = ["light", "dark", "system"] as const;
/** A reader's choice of mode: `light`, `dark`, or `system` to follow the operating system's setting. */
export type ThemeMode = (typeof THEME_MODES)[number];
/** The mode on screen, with `system` resolved to `light` or `dark`. */
export type ResolvedThemeMode = Exclude<ThemeMode, "system">;

/** The `localStorage` key the mode is saved under. It's namespaced because another library or
    the app's own code may already use "theme". Pass `storageKey` when two apps share an origin
    and must not share a choice. */
export const MODE_STORAGE_KEY = "adire-ui-mode";

/**
 * Where a choice is saved: the Web Storage interface, so `localStorage`, `sessionStorage`
 * or an adapter over a cookie or your own store fits.
 */
export type ThemeModeStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

/* Read only when called: a module-level `localStorage` would throw on the server and in
   a browser that blocks storage. */
function getStorage(storage: ThemeModeStorage | undefined): ThemeModeStorage {
  return storage ?? window.localStorage;
}

/** The props of `ThemeModeScript`. */
export interface ThemeModeScriptProps {
  /** The mode used when nothing is saved yet. `system` follows the operating system's setting. */
  defaultMode?: ThemeMode;
  /**
   * The choice, when the server already knows it (from a cookie or the reader's
   * account). Stored values are then ignored; "system" still resolves here.
   */
  mode?: ThemeMode;
  /**
   * The `localStorage` key the script reads the saved choice from. Match it on `ThemeModeProvider`.
   * @default "adire-ui-mode"
   */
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
 * An inline script that sets `data-mode` and `color-scheme` on `<html>` before the first paint,
 * so a dark-mode reader never sees a light flash and native scrollbars and form controls match.
 * Render it in `<head>` of a server-rendered app; anything that runs after hydration is too late.
 * An app rendered only in the browser loads `adire-ui-mode.js` from `index.html` instead.
 * It sets only the starting mode; a toggle changes it later through `ThemeModeProvider` or `applyMode`.
 */
export function ThemeModeScript({
  defaultMode = "system",
  mode,
  storageKey = MODE_STORAGE_KEY,
  nonce,
}: ThemeModeScriptProps) {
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
  storageKey = MODE_STORAGE_KEY,
  fallback: ThemeMode = "system",
  storage?: ThemeModeStorage,
): ThemeMode {
  /* A choice storage refused is newer than anything storage still holds (a full quota
     refuses writes but still reads), so it wins, as in @timonwa/react-hooks. */
  const unsaved = unsavedModes.get(storageKey);
  if (unsaved) return unsaved;
  try {
    const stored = getStorage(storage).getItem(storageKey);
    if (isThemeMode(stored)) return stored;
  } catch {
    /* Blocked storage: nothing stored to read. */
  }
  return fallback;
}

/** The OS preference, or light where the browser can't say (old webviews, jsdom, the server). */
export function readSystemMode(): ResolvedThemeMode {
  /* Light on the server too, where there's no window to ask. */
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
    ? "dark"
    : "light";
}

/** Sets the resolved mode on <html>: the attribute the stylesheets read, and color-scheme. */
export function setModeAttribute(resolved: ResolvedThemeMode) {
  /* Nothing to set on the server; the inline script sets it before paint. */
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-mode", resolved);
  root.style.colorScheme = resolved;
}

/**
 * Saves a choice without changing the page, for code that paints the mode itself. When
 * the browser refuses the write, the choice is kept for the page's life.
 */
export function saveMode(
  mode: ThemeMode,
  storageKey = MODE_STORAGE_KEY,
  storage?: ThemeModeStorage,
) {
  try {
    getStorage(storage).setItem(storageKey, mode);
    unsavedModes.delete(storageKey);
  } catch {
    unsavedModes.set(storageKey, mode);
  }
}

/**
 * Applies a mode to `<html>` and saves it, for a toggle of your own. Returns the mode on
 * screen, with `system` resolved to `light` or `dark`. Saves to `localStorage` unless you
 * pass another `storage`.
 */
export function applyMode(
  mode: ThemeMode,
  storageKey = MODE_STORAGE_KEY,
  storage?: ThemeModeStorage,
): ResolvedThemeMode {
  const resolved = mode === "system" ? readSystemMode() : mode;
  setModeAttribute(resolved);
  saveMode(mode, storageKey, storage);
  return resolved;
}

/** Forgets the saved choice, so the next read falls back to the default mode. */
export function clearStoredMode(
  storageKey = MODE_STORAGE_KEY,
  storage?: ThemeModeStorage,
) {
  unsavedModes.delete(storageKey);
  try {
    getStorage(storage).removeItem(storageKey);
  } catch {
    /* Blocked storage: nothing was saved there to forget. */
  }
}
