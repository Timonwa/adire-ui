import { act, createElement, useRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDismiss, useEscapeKey, type DismissOptions } from "./dismiss";

/* Tells React these updates are wrapped in act, so it doesn't warn and flushes them. */
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  document.body.replaceChildren();
});

function mount(element: ReturnType<typeof createElement>) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(element));
  cleanups.push(() => act(() => root.unmount()));
  return container;
}

function Panel(options: DismissOptions) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDismiss([panelRef], options);
  return createElement(
    "div",
    null,
    createElement("div", { ref: panelRef, "data-testid": "panel" }, "Panel"),
    createElement("button", { type: "button" }, "Outside"),
  );
}

const press = (target: Element, pointerType: string) => {
  target.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, pointerType }),
  );
  target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
};

describe("useDismiss", () => {
  it("dismisses on a mouse press outside, not inside", () => {
    const onDismiss = vi.fn();
    const host = mount(createElement(Panel, { open: true, onDismiss }));
    act(() => press(host.querySelector('[data-testid="panel"]')!, "mouse"));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => press(host.querySelector("button")!, "mouse"));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("waits for a touch's click, so a scroll that never clicks keeps it open", () => {
    const onDismiss = vi.fn();
    const host = mount(createElement(Panel, { open: true, onDismiss }));
    const outside = host.querySelector("button")!;
    act(() => {
      outside.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          pointerType: "touch",
        }),
      );
    });
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => {
      outside.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("keeps the panel open when shouldDismiss says no", () => {
    const onDismiss = vi.fn();
    const host = mount(
      createElement(Panel, {
        open: true,
        onDismiss,
        shouldDismiss: () => false,
      }),
    );
    act(() => press(host.querySelector("button")!, "mouse"));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("doesn't listen while closed", () => {
    const onDismiss = vi.fn();
    const host = mount(createElement(Panel, { open: false, onDismiss }));
    act(() => press(host.querySelector("button")!, "mouse"));
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

function EscapeLayer({
  onEscape,
  enabled,
}: {
  onEscape: (event: KeyboardEvent) => void;
  enabled: boolean;
}) {
  useEscapeKey(onEscape, { enabled });
  return null;
}

describe("useEscapeKey", () => {
  it("passes the key event to the handler and claims it", () => {
    const onEscape = vi.fn();
    mount(createElement(EscapeLayer, { onEscape, enabled: true }));
    const event = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
    });
    act(() => {
      document.dispatchEvent(event);
    });
    expect(onEscape).toHaveBeenCalledWith(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("does nothing while disabled", () => {
    const onEscape = vi.fn();
    mount(createElement(EscapeLayer, { onEscape, enabled: false }));
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(onEscape).not.toHaveBeenCalled();
  });
});
