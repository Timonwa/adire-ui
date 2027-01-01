import { act, createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LiveText } from "@/ui/composites/live-shared";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const containers: HTMLElement[] = [];
afterEach(() => {
  for (const container of containers.splice(0)) container.remove();
});

function makeContainer(html: string) {
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  containers.push(container);
  return container;
}

describe("LiveText", () => {
  it("renders its words in server HTML", () => {
    expect(renderToString(createElement(LiveText, null, "Saved"))).toContain(
      "Saved",
    );
  });

  it("keeps the words while hydrating, so nothing blinks out", () => {
    const element = createElement(
      "p",
      { role: "status" },
      createElement(LiveText, null, "Saved"),
    );
    const container = makeContainer(renderToString(element));
    /* React repairs a mismatch by rendering again, so the final text alone can't show one. */
    const onRecoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
      root = hydrateRoot(container, element, { onRecoverableError });
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.textContent).toBe("Saved");
    act(() => root?.unmount());
  });
});
