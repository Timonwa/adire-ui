import { act, createElement, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { useFocusHeldWhileInert, useReturnFocus } from "./focus";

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

/* Lets queued microtasks (the hook's focus restore) run. */
const flush = () => new Promise<void>((resolve) => queueMicrotask(resolve));

function Disclosure({ enabled }: { enabled: boolean }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useReturnFocus(open, { containerRef: panelRef, enabled });
  return createElement(
    "div",
    null,
    createElement(
      "button",
      { type: "button", onClick: () => setOpen(true) },
      "Open",
    ),
    open &&
      createElement(
        "div",
        { ref: panelRef },
        createElement(
          "button",
          { type: "button", onClick: () => setOpen(false) },
          "Close",
        ),
      ),
  );
}

async function openThenCloseFromInside(host: HTMLElement) {
  const opener = host.querySelector("button")!;
  opener.focus();
  act(() => opener.click());
  const close = host.querySelectorAll("button")[1]!;
  close.focus();
  act(() => close.click());
  await flush();
  return opener;
}

describe("useReturnFocus", () => {
  it("returns focus to the opener when the panel takes focus with it", async () => {
    const host = mount(createElement(Disclosure, { enabled: true }));
    const opener = await openThenCloseFromInside(host);
    expect(document.activeElement).toBe(opener);
  });

  it("leaves focus alone when enabled is false", async () => {
    const host = mount(createElement(Disclosure, { enabled: false }));
    const opener = await openThenCloseFromInside(host);
    expect(document.activeElement).not.toBe(opener);
  });
});

function BusyList({ busy }: { busy: boolean }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const handlers = useFocusHeldWhileInert(holderRef, { inert: busy });
  return createElement(
    "div",
    { ref: holderRef, tabIndex: 0, "data-testid": "holder" },
    createElement(
      "div",
      { inert: busy, ...handlers },
      createElement("button", { type: "button" }, "Next page"),
    ),
  );
}

describe("useFocusHeldWhileInert", () => {
  /* Giving focus back when the wait ends is checked in a real browser by
     ListFilterMenu's FocusStaysWhileBusy story; focus() during a test commit doesn't move. */
  it("holds focus on the holder while inert, instead of dropping it to the page", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    cleanups.push(() => act(() => root.unmount()));
    act(() => root.render(createElement(BusyList, { busy: false })));
    act(() => container.querySelector("button")!.focus());
    act(() => root.render(createElement(BusyList, { busy: true })));
    const holder = container.querySelector('[data-testid="holder"]')!;
    expect(document.activeElement).toBe(holder);
    expect(document.activeElement).not.toBe(document.body);
  });

  it("keeps a tabindex the app set on the holder", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    cleanups.push(() => act(() => root.unmount()));
    act(() => root.render(createElement(BusyList, { busy: false })));
    act(() => container.querySelector("button")!.focus());
    act(() => root.render(createElement(BusyList, { busy: true })));
    act(() => root.render(createElement(BusyList, { busy: false })));
    const holder = container.querySelector('[data-testid="holder"]')!;
    expect(holder.getAttribute("tabindex")).toBe("0");
  });
});
