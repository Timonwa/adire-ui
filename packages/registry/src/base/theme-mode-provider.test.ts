import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ThemeModeProvider,
  useThemeMode,
  type ThemeModeContextValue,
  type ThemeModeProviderProps,
} from "@/ui/base/theme-mode-provider";
import { MODE_STORAGE_KEY } from "@/ui/base/theme-mode-script";

/* React warns unless the environment says act() is in use. */
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let context: ThemeModeContextValue | null = null;

function Reader() {
  context = useThemeMode();
  return null;
}

function render(props: Omit<ThemeModeProviderProps, "children"> = {}) {
  const container = document.createElement("div");
  document.body.append(container);
  root ??= createRoot(container);
  act(() => {
    root!.render(
      createElement(ThemeModeProvider, {
        ...props,
        children: createElement(Reader),
      }),
    );
  });
  return context!;
}

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  context = null;
  localStorage.clear();
  delete document.documentElement.dataset.mode;
});

describe("ThemeModeProvider", () => {
  it("applies a choice to data-mode and stores it", () => {
    render();
    act(() => context!.setMode("dark"));
    expect(context!.mode).toBe("dark");
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
  });

  /* On hydration useSyncExternalStore renders the server snapshot first, so a provider
     that stored on mount would write its default over the reader's choice on every load. */
  it("stores nothing until a choice is made", () => {
    render();
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
  });

  it("starts from defaultMode when nothing is stored", () => {
    expect(render({ defaultMode: "dark" }).mode).toBe("dark");
    expect(document.documentElement.dataset.mode).toBe("dark");
  });

  it("keeps the choice under its own storageKey", () => {
    render({ storageKey: "docs-mode" });
    act(() => context!.setMode("light"));
    expect(localStorage.getItem("docs-mode")).toBe("light");
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
  });

  it("given mode, reports a choice through onModeChange and stores nothing", () => {
    const onModeChange = vi.fn();
    render({ mode: "light", onModeChange });
    expect(document.documentElement.dataset.mode).toBe("light");
    act(() => context!.setMode("dark"));
    expect(onModeChange).toHaveBeenCalledWith("dark");
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
    /* The app saves the choice and hands it back. */
    render({ mode: "dark", onModeChange });
    expect(document.documentElement.dataset.mode).toBe("dark");
  });

  it("passes the current choice to a function given to setMode", () => {
    render({ defaultMode: "light" });
    act(() =>
      context!.setMode((current) => (current === "light" ? "dark" : "light")),
    );
    expect(context!.mode).toBe("dark");
    act(() =>
      context!.setMode((current) => (current === "light" ? "dark" : "light")),
    );
    expect(context!.mode).toBe("light");
  });

  it("toggles to the opposite of the mode on screen", () => {
    render({ defaultMode: "light" });
    act(() => context!.toggleMode());
    expect(context!.mode).toBe("dark");
    expect(document.documentElement.dataset.mode).toBe("dark");
    act(() => context!.toggleMode());
    expect(context!.mode).toBe("light");
  });

  /* The test browser reports a light system setting, so the toggle picks dark. */
  it("toggles from system to the opposite of what the OS shows", () => {
    render();
    expect(context!.resolvedMode).toBe("light");
    act(() => context!.toggleMode());
    expect(context!.mode).toBe("dark");
  });

  it("resetMode forgets the saved choice and goes back to defaultMode", () => {
    const onModeChange = vi.fn();
    render({ defaultMode: "light", onModeChange });
    act(() => context!.setMode("dark"));
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
    act(() => context!.resetMode());
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
    expect(context!.mode).toBe("light");
    expect(document.documentElement.dataset.mode).toBe("light");
    expect(onModeChange).toHaveBeenLastCalledWith("light");
  });

  it("saves to the storage it's given, and not to localStorage", () => {
    render({ storage: sessionStorage });
    act(() => context!.setMode("dark"));
    expect(sessionStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
    act(() => context!.resetMode());
    expect(sessionStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
    sessionStorage.clear();
  });

  it("reports the system setting as systemMode, whatever the reader chose", () => {
    render({ defaultMode: "dark" });
    expect(context!.mode).toBe("dark");
    expect(context!.systemMode).toBe(
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light",
    );
  });

  it("shows forcedMode while keeping the reader's saved choice", () => {
    render({ forcedMode: "dark" });
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(context!.resolvedMode).toBe("dark");
    act(() => context!.setMode("light"));
    /* Saved, but the forced mode stays on screen. */
    expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("light");
    expect(context!.mode).toBe("light");
    expect(document.documentElement.dataset.mode).toBe("dark");
    /* Without forcedMode, the saved choice shows. */
    render({});
    expect(document.documentElement.dataset.mode).toBe("light");
  });

  it("with suppressTransitions, drops transitions for one frame as the mode changes", async () => {
    render({ defaultMode: "light", suppressTransitions: true });
    act(() => context!.setMode("dark"));
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(document.documentElement.hasAttribute("data-mode-changing")).toBe(
      true,
    );
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(document.documentElement.hasAttribute("data-mode-changing")).toBe(
      false,
    );
  });

  it("without suppressTransitions, leaves transitions alone", () => {
    render({ defaultMode: "light" });
    act(() => context!.setMode("dark"));
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(document.documentElement.hasAttribute("data-mode-changing")).toBe(
      false,
    );
  });
});
