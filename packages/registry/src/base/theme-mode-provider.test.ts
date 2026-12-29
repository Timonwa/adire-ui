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
});
