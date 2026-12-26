"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  MODE_KEY,
  applyMode,
  readStoredMode,
  readSystemMode,
  reflectMode,
  type ThemeMode,
} from "@/ui/base/theme-script";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The mode on screen: `light` or `dark`, with `system` already resolved. */
export type ResolvedThemeMode = "light" | "dark";

/** What `useThemeMode` returns: the reader's choice, the mode on screen, and a way to change it. */
export interface ThemeModeContextValue {
  /** The reader's choice: light, dark, or follow the OS. */
  mode: ThemeMode;
  /** The mode on screen now, with `system` resolved to `light` or `dark`. */
  resolvedMode: ResolvedThemeMode;
  /** Applies a new choice to the page, saves it (unless the provider has `mode`) and calls `onModeChange`. */
  setMode: (next: ThemeMode) => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

/* Same-tab writes do not fire the `storage` event, so setMode notifies these
   directly; another tab's write arrives through the event. */
const modeListeners = new Set<() => void>();

function subscribeToMode(onChange: () => void) {
  modeListeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    modeListeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function subscribeToSystem(onChange: () => void) {
  /* No matchMedia (old webviews, jsdom): nothing will change, so nothing to hear. */
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The props of `ThemeModeProvider`. */
export interface ThemeModeProviderProps {
  /** The part of your app that reads or changes the mode, usually the whole app. */
  children: ReactNode;
  /** Used when nothing is stored yet. Must match the `<ThemeScript>` in `<head>`. */
  defaultMode?: ThemeMode;
  /**
   * The `localStorage` key the choice is saved under. Defaults to the same one `ThemeScript` reads.
   * @default "adire-ui-mode"
   */
  storageKey?: string;
  /**
   * The choice, for an app that stores it itself (a cookie, the reader's account).
   * Given, nothing is read from or written to localStorage; save it in `onModeChange`.
   */
  mode?: ThemeMode;
  /** Called with every new choice, stored or not. */
  onModeChange?: (mode: ThemeMode) => void;
}

/**
 * Owns the `data-mode` attribute the stylesheets read, so an app does not have
 * to. `ThemeScript` has already painted the right mode before hydration; this
 * keeps it current and gives a toggle something to call.
 *
 * The stored choice and the OS preference are both external stores, so each is
 * read through `useSyncExternalStore` and the resolved mode is derived: there
 * is no state to fall out of sync. Pass `mode` to keep the choice yourself.
 */
export function ThemeModeProvider({
  children,
  defaultMode = "system",
  storageKey = MODE_KEY,
  mode: controlledMode,
  onModeChange,
}: ThemeModeProviderProps) {
  const storedMode = useSyncExternalStore(
    subscribeToMode,
    () => readStoredMode(storageKey, defaultMode),
    () => defaultMode,
  );
  const systemMode = useSyncExternalStore(
    subscribeToSystem,
    readSystemMode,
    () => "light" as const,
  );
  const mode = controlledMode ?? storedMode;
  const resolvedMode = mode === "system" ? systemMode : mode;

  /* Reflect only — never `applyMode`, which also persists. Hydration renders the
	   SERVER snapshot (`defaultMode`) first: persisting it would overwrite the stored
	   choice on every load, and writing `resolvedMode` would flash the wrong mode over
	   ThemeScript's — so the stores are read here directly. Only setMode persists. */
  useEffect(() => {
    const chosen = controlledMode ?? readStoredMode(storageKey, defaultMode);
    reflectMode(chosen === "system" ? readSystemMode() : chosen);
  }, [resolvedMode, controlledMode, storageKey, defaultMode]);

  /* Memoized, as in @timonwa/react-hooks, so an app without the React Compiler doesn't
     re-render every consumer on each render; the latest onModeChange is read from a ref. */
  const onModeChangeRef = useRef(onModeChange);
  useEffect(() => {
    onModeChangeRef.current = onModeChange;
  });
  const isControlled = controlledMode !== undefined;
  const setMode = useCallback(
    (next: ThemeMode) => {
      if (!isControlled) {
        applyMode(next, storageKey);
        for (const notify of modeListeners) notify();
      }
      onModeChangeRef.current?.(next);
    },
    [isControlled, storageKey],
  );
  const value = useMemo(
    () => ({ mode, resolvedMode, setMode }),
    [mode, resolvedMode, setMode],
  );

  return <ThemeModeContext value={value}>{children}</ThemeModeContext>;
}

/** The provider's value, or null outside one: for a part that also works without it. */
export function useOptionalThemeMode(): ThemeModeContextValue | null {
  return useContext(ThemeModeContext);
}

/** The provider's mode, the mode on screen and `setMode`. Throws outside a `ThemeModeProvider`. */
export function useThemeMode(): ThemeModeContextValue {
  const context = useOptionalThemeMode();
  if (!context) {
    throw new Error("useThemeMode must be used inside <ThemeModeProvider>");
  }
  return context;
}
