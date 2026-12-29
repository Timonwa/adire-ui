import { act, createElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { LiveText } from "@/ui/composites/live-shared";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const containers: HTMLElement[] = [];
afterEach(() => {
  for (const container of containers.splice(0)) container.remove();
});

function makeContainer(html = "") {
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
    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
      root = hydrateRoot(container, element);
    });
    expect(container.textContent).toBe("Saved");
    act(() => root?.unmount());
  });

  it("fills its words in when new on the client", async () => {
    const container = makeContainer();
    const root = createRoot(container);
    /* Rendered without act, so the first commit can be seen before the effect fills it. */
    root.render(
      createElement(
        "p",
        { role: "status" },
        createElement(LiveText, null, "Saved"),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await act(async () => {});
    expect(container.textContent).toBe("Saved");
    act(() => root.unmount());
  });
});
