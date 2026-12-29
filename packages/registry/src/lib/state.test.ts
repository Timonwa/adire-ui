import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useControllableState } from "@/lib/utils/state";

/* Tells React these updates are wrapped in act, so it doesn't warn and flushes them. */
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

/* Renders the hook with a controlled value the test can change between renders. */
function renderState(
  value: string | undefined,
  onValueChange: (value: string) => void,
) {
  const container = document.createElement("div");
  const root = createRoot(container);
  const latest: { current?: [string, (next: string) => void] } = {};
  function Probe({ controlled }: { controlled: string | undefined }) {
    latest.current = useControllableState(controlled, {
      defaultValue: "indigo",
      onValueChange,
    });
    return null;
  }
  const render = (controlled: string | undefined) =>
    act(() => root.render(createElement(Probe, { controlled })));
  render(value);
  cleanups.push(() => act(() => root.unmount()));
  return {
    get value() {
      if (!latest.current) throw new Error("Hook did not render");
      return latest.current[0];
    },
    set(next: string) {
      act(() => latest.current?.[1](next));
    },
    rerender: render,
  };
}

describe("useControllableState", () => {
  it("keeps its own value when uncontrolled, starting at defaultValue", () => {
    const onValueChange = vi.fn();
    const state = renderState(undefined, onValueChange);
    expect(state.value).toBe("indigo");
    state.set("kola");
    expect(state.value).toBe("kola");
    expect(onValueChange).toHaveBeenCalledWith("kola");
  });

  it("reads the caller's value when controlled, and only reports a change", () => {
    const onValueChange = vi.fn();
    const state = renderState("wax", onValueChange);
    state.set("kola");
    expect(state.value).toBe("wax");
    expect(onValueChange).toHaveBeenCalledWith("kola");
    state.rerender("kola");
    expect(state.value).toBe("kola");
  });

  it("stays quiet when the new value is the current one", () => {
    const onValueChange = vi.fn();
    const state = renderState(undefined, onValueChange);
    state.set("indigo");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
