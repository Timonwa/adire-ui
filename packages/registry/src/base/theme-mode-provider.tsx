"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  MODE_STORAGE_KEY,
  clearStoredMode,
  readStoredMode,
  readSystemMode,
  saveMode,
  setModeAttribute,
  type ResolvedThemeMode,
  type ThemeMode,
  type ThemeModeStorage,
} from "@/ui/base/theme-mode-script";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export type { ResolvedThemeMode, ThemeModeStorage };

/** A new choice for `setMode`: a mode, or a function that takes the current choice and returns the next. */
export type ThemeModeUpdate = ThemeMode | ((current: ThemeMode) => ThemeMode);

/** What `useThemeMode` returns: the reader's choice, the mode on screen, and a way to change it. */
export interface ThemeModeContextValue {
  /** The reader's choice: `light`, `dark`, or `system` to follow their device. */
  mode: ThemeMode;
  /** The mode on screen now, with `system` resolved to `light` or `dark`, or `forcedMode` when it's set. */
  resolvedMode: ResolvedThemeMode;
  /** The device's own setting, `light` or `dark`, whatever the reader chose. */
  systemMode: ResolvedThemeMode;
  /** Changes the choice: shows it, saves it, and calls `onModeChange`. When the provider has `mode`, it only calls `onModeChange`. Takes a mode, or a function of the current choice. */
  setMode: (next: ThemeModeUpdate) => void;
  /** Chooses the opposite of the mode on screen, `light` or `dark`. It never chooses `system`. */
  toggleMode: () => void;
  /** Forgets the saved choice, goes back to `defaultMode`, and calls `onModeChange` with it. */
  resetMode: () => void;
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
  /** The mode used until the reader chooses one. Match it on `ThemeModeScript`. */
  defaultMode?: ThemeMode;
  /**
   * The key the choice is saved under. Match it on `ThemeModeScript`.
   * @default "adire-ui-mode"
   */
  storageKey?: string;
  /**
   * The reader's choice, when your app keeps it, such as in a cookie. The provider then
   * saves nothing itself, so save each new choice in `onModeChange`.
   */
  mode?: ThemeMode;
  /** Called with each new choice, whether or not the provider saves it. */
  onModeChange?: (mode: ThemeMode) => void;
  /**
   * Where the choice is saved, in place of `localStorage`. Define the object outside your
   * component. `ThemeModeScript` reads only `localStorage`, so it can't see a choice saved
   * anywhere else.
   * @default localStorage
   */
  storage?: ThemeModeStorage;
  /** Shows this mode whatever the reader chose, such as while a page that's always dark is open. Their choice stays saved, and shows again once `forcedMode` is removed. Set it on your app's one provider, not on a second one inside it. */
  forcedMode?: ThemeMode;
  /** Turns CSS transitions off for the moment the mode changes, so every color switches at once. */
  suppressTransitions?: boolean;
}

/* Sets the attribute base.css reads to drop transitions, applies the mode, makes the
   browser compute styles with transitions off, then removes it on the next frame. */
function applyWithoutTransitions(apply: () => void) {
  const root = document.documentElement;
  root.setAttribute("data-mode-changing", "");
  apply();
  void window.getComputedStyle(root).color;
  requestAnimationFrame(() => root.removeAttribute("data-mode-changing"));
}

/**
 * Keeps the page's mode current after it loads: it shows and saves a new choice, follows the
 * device while the choice is `system`, and hears a choice made in another tab. Render one
 * around your app, and read it with `useThemeMode`.
 */
/* The stored choice and the OS preference are external stores, read through
   useSyncExternalStore, so there's no state to fall out of sync. */
export function ThemeModeProvider({
  children,
  defaultMode = "system",
  storageKey = MODE_STORAGE_KEY,
  mode: controlledMode,
  onModeChange,
  storage,
  forcedMode,
  suppressTransitions = false,
}: ThemeModeProviderProps) {
  const storedMode = useSyncExternalStore(
    subscribeToMode,
    () => readStoredMode(storageKey, defaultMode, storage),
    () => defaultMode,
  );
  const systemMode = useSyncExternalStore(
    subscribeToSystem,
    readSystemMode,
    () => "light" as const,
  );
  const mode = controlledMode ?? storedMode;
  const shownMode = forcedMode ?? mode;
  const resolvedMode = shownMode === "system" ? systemMode : shownMode;

  /* Reflect only — never `applyMode`, which also persists. Hydration renders the
	   SERVER snapshot (`defaultMode`) first: persisting it would overwrite the stored
	   choice on every load, and writing `resolvedMode` would flash the wrong mode over
	   ThemeModeScript's — so the stores are read here directly. Only setMode persists. */
  useEffect(() => {
    const chosen =
      forcedMode ??
      controlledMode ??
      readStoredMode(storageKey, defaultMode, storage);
    const resolved = chosen === "system" ? readSystemMode() : chosen;
    if (document.documentElement.getAttribute("data-mode") === resolved) return;
    if (suppressTransitions) {
      applyWithoutTransitions(() => setModeAttribute(resolved));
    } else {
      setModeAttribute(resolved);
    }
  }, [
    resolvedMode,
    forcedMode,
    controlledMode,
    storageKey,
    defaultMode,
    storage,
    suppressTransitions,
  ]);

  /* Memoized, as in @timonwa/react-hooks, so an app without the React Compiler doesn't
     re-render every consumer on each render; the latest onModeChange is read from a ref. */
  const onModeChangeRef = useRef(onModeChange);
  useEffect(() => {
    onModeChangeRef.current = onModeChange;
  });
  const isControlled = controlledMode !== undefined;
  const setMode = useCallback(
    (update: ThemeModeUpdate) => {
      const next = typeof update === "function" ? update(mode) : update;
      if (!isControlled) {
        /* Save only; the effect above paints, so forcedMode and suppressTransitions hold. */
        saveMode(next, storageKey, storage);
        for (const notify of modeListeners) notify();
      }
      onModeChangeRef.current?.(next);
    },
    [mode, isControlled, storageKey, storage],
  );
  const toggleMode = useCallback(
    () => setMode(resolvedMode === "dark" ? "light" : "dark"),
    [resolvedMode, setMode],
  );
  const resetMode = useCallback(() => {
    if (!isControlled) {
      clearStoredMode(storageKey, storage);
      for (const notify of modeListeners) notify();
    }
    onModeChangeRef.current?.(defaultMode);
  }, [isControlled, storageKey, storage, defaultMode]);
  const value = useMemo(
    () => ({ mode, resolvedMode, systemMode, setMode, toggleMode, resetMode }),
    [mode, resolvedMode, systemMode, setMode, toggleMode, resetMode],
  );

  return <ThemeModeContext value={value}>{children}</ThemeModeContext>;
}

/** Returns what `useThemeMode` does, or `null` outside a `ThemeModeProvider`, for a component that also works without one. */
export function useOptionalThemeMode(): ThemeModeContextValue | null {
  return use(ThemeModeContext);
}

/** Returns the reader's choice, the mode on screen, and the functions that change it. Throws outside a `ThemeModeProvider`. */
export function useThemeMode(): ThemeModeContextValue {
  const context = useOptionalThemeMode();
  if (!context) {
    throw new Error("useThemeMode must be used inside <ThemeModeProvider>");
  }
  return context;
}
