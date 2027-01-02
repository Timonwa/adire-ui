/** Every mode a reader can choose, in the order a toggle offers them. */
export const THEME_MODES = ["light", "dark", "system"] as const;
/** A reader's choice of mode: `light`, `dark`, or `system` to follow the operating system's setting. */
export type ThemeMode = (typeof THEME_MODES)[number];
/** The mode on screen, with `system` resolved to `light` or `dark`. */
export type ResolvedThemeMode = Exclude<ThemeMode, "system">;

/** The `localStorage` key a choice is saved under unless you pass another `storageKey`. */
export const MODE_STORAGE_KEY = "adire-ui-mode";

/**
 * Where a choice is saved: an object with the `getItem`, `setItem`, and `removeItem` of
 * `localStorage`, such as `sessionStorage` or your own over another store.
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
   * The reader's choice, when your server knows it, such as from a cookie. The script then
   * ignores anything saved in the browser, and still works out `system` from the device.
   */
  mode?: ThemeMode;
  /**
   * The `localStorage` key the script reads the saved choice from. Match it on `ThemeModeProvider`.
   * @default "adire-ui-mode"
   */
  storageKey?: string;
  /** The request's nonce, for a Content Security Policy that runs only the inline scripts that carry it. */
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
 * An inline script for `<head>` that sets `data-mode` and `color-scheme` on `<html>` before the
 * first paint, so a server-rendered page never opens in the wrong mode. An app rendered only in
 * the browser loads `adire-ui-mode.js` from `index.html` instead. It sets the starting mode;
 * `ThemeModeProvider` or `applyMode` changes it later.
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

/** Returns the saved choice, or `fallback` when nothing valid is saved and on the server. */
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

/** Returns the device's setting, `light` or `dark`. It's `light` on the server and where the browser can't say. */
export function readSystemMode(): ResolvedThemeMode {
  /* Light on the server too, where there's no window to ask. */
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
    ? "dark"
    : "light";
}

/** Sets `data-mode` and `color-scheme` on `<html>`, without saving anything. */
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
 * Shows a mode and saves it as the reader's choice, for a control in an app without
 * `ThemeModeProvider`. Returns the mode on screen, with `system` resolved to `light` or
 * `dark`. Saves to `localStorage` unless you pass another `storage`.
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

/** Forgets the saved choice, so the next page opens in the default mode. It doesn't change the page that's open. */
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
