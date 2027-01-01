import { act, createElement, useRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { useAnchoredPanel, type AnchoredPlacement } from "./anchor";

/* Tells React these updates are wrapped in act, so it doesn't warn and flushes them. */
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  document.body.replaceChildren();
});

/* Floating UI resolves its position in a promise; a few frames let it settle. */
const settle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

function Anchored({
  popover,
  report,
}: {
  popover: boolean;
  report: (placement: AnchoredPlacement) => void;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  report(useAnchoredPanel(anchorRef, panelRef, { open: true, side: "top" }));
  return createElement(
    "div",
    null,
    createElement("button", { ref: anchorRef, type: "button" }, "Stall"),
    createElement(
      "div",
      {
        ref: panelRef,
        ...(popover && { popover: "manual" }),
        style: { position: "fixed", height: "4rem" },
      },
      "Prices",
    ),
  );
}

function mount(popover: boolean) {
  const reports: AnchoredPlacement[] = [];
  const container = document.createElement("div");
  /* At the top of the page, so a panel asked for on top has no room and flips. */
  container.style.cssText = "position: absolute; top: 0; left: 0";
  document.body.append(container);
  const root = createRoot(container);
  act(() =>
    root.render(
      createElement(Anchored, {
        popover,
        report: (placement) => reports.push(placement),
      }),
    ),
  );
  cleanups.push(() => act(() => root.unmount()));
  return { container, reports };
}

describe("useAnchoredPanel", () => {
  it("reports the side it landed on after flipping", async () => {
    const { container, reports } = mount(true);
    await settle();
    expect(reports.at(-1)?.side).toBe("bottom");
    expect(container.querySelector("[popover]")?.matches(":popover-open")).toBe(
      true,
    );
  });

  it("places a panel without the popover attribute instead of throwing", async () => {
    const { container } = mount(false);
    await settle();
    const panel = container.querySelectorAll("div")[1]!;
    expect(panel.style.top).not.toBe("");
  });
});
