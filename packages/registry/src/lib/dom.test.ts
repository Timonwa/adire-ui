import { createElement, type KeyboardEvent, type SyntheticEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  composeEventHandlers,
  getArrowKeyIndex,
  getNodeText,
  isFocusable,
  isRightToLeft,
  isShown,
  joinIds,
} from "./dom";

afterEach(() => {
  document.body.replaceChildren();
});

function mount(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.append(host);
  return host;
}

describe("joinIds", () => {
  it("joins the ids it's given, skipping empty ones", () => {
    expect(joinIds("a", undefined, "", false, null, "b")).toBe("a b");
  });

  it("returns undefined when nothing is left, so no empty attribute renders", () => {
    expect(joinIds(undefined, "", false)).toBeUndefined();
  });
});

describe("getNodeText", () => {
  it("reads text through elements, arrays and numbers", () => {
    const node = createElement(
      "span",
      null,
      "Indigo ",
      createElement("strong", null, ["wax ", 3]),
    );
    expect(getNodeText(node)).toBe("Indigo wax 3");
  });

  it("reads nothing from booleans and null", () => {
    expect(getNodeText([true, null, false, undefined])).toBe("");
  });
});

describe("isRightToLeft", () => {
  it("follows the dir an element inherits", () => {
    const host = mount('<div dir="rtl"><span></span></div><span></span>');
    const [inside, outside] = host.querySelectorAll("span");
    expect(isRightToLeft(inside!)).toBe(true);
    expect(isRightToLeft(outside!)).toBe(false);
  });
});

describe("getArrowKeyIndex", () => {
  const press = (key: string, dir = "ltr") =>
    ({
      key,
      currentTarget: mount(
        `<div dir="${dir}"><button></button></div>`,
      ).querySelector("button"),
    }) as unknown as KeyboardEvent<HTMLElement>;

  it("steps along the row and comes round at either end", () => {
    expect(getArrowKeyIndex(press("ArrowRight"), { from: 0, count: 3 })).toBe(
      1,
    );
    expect(getArrowKeyIndex(press("ArrowRight"), { from: 2, count: 3 })).toBe(
      0,
    );
    expect(getArrowKeyIndex(press("ArrowLeft"), { from: 0, count: 3 })).toBe(2);
  });

  it("swaps left and right in a right-to-left page", () => {
    const options = { from: 1, count: 3 };
    expect(getArrowKeyIndex(press("ArrowRight", "rtl"), options)).toBe(0);
    expect(getArrowKeyIndex(press("ArrowLeft", "rtl"), options)).toBe(2);
  });

  it("goes to the first and last items that can be used", () => {
    const options = {
      from: 1,
      count: 4,
      isDisabled: (index: number) => index === 0 || index === 3,
    };
    expect(getArrowKeyIndex(press("Home"), options)).toBe(1);
    expect(getArrowKeyIndex(press("End"), options)).toBe(2);
    expect(getArrowKeyIndex(press("ArrowRight"), { ...options, from: 2 })).toBe(
      1,
    );
  });

  it("leaves the keys across its direction, and every other key, alone", () => {
    const options = { from: 1, count: 3 };
    expect(getArrowKeyIndex(press("ArrowDown"), options)).toBeNull();
    expect(getArrowKeyIndex(press("Enter"), options)).toBeNull();
    expect(
      getArrowKeyIndex(press("ArrowRight"), {
        ...options,
        orientation: "vertical",
      }),
    ).toBeNull();
  });

  it("stays put at the end when it doesn't come round", () => {
    expect(
      getArrowKeyIndex(press("ArrowDown"), {
        from: 2,
        count: 3,
        orientation: "vertical",
        loop: false,
      }),
    ).toBe(2);
  });

  it("moves by a row in a grid, passing over disabled items and stopping at the last row", () => {
    const grid = {
      count: 9,
      columns: 3,
      orientation: "both",
      isDisabled: (index: number) => index === 4,
    } as const;
    expect(getArrowKeyIndex(press("ArrowDown"), { ...grid, from: 0 })).toBe(3);
    expect(getArrowKeyIndex(press("ArrowDown"), { ...grid, from: 1 })).toBe(7);
    expect(getArrowKeyIndex(press("ArrowDown"), { ...grid, from: 7 })).toBe(7);
    expect(getArrowKeyIndex(press("ArrowRight"), { ...grid, from: 3 })).toBe(5);
  });

  it("stays put when every item is disabled", () => {
    expect(
      getArrowKeyIndex(press("ArrowRight"), {
        from: 1,
        count: 3,
        isDisabled: () => true,
      }),
    ).toBe(1);
  });
});

describe("isFocusable", () => {
  it("accepts an enabled, shown control", () => {
    const host = mount("<button>Save</button>");
    expect(isFocusable(host.querySelector("button")!)).toBe(true);
  });

  it("refuses disabled, hidden, inert, tabindex -1 and plain elements", () => {
    const host = mount(`
      <button disabled>a</button>
      <div hidden><button>b</button></div>
      <div inert><button>c</button></div>
      <button tabindex="-1">d</button>
      <span>e</span>
      <input type="hidden" />
    `);
    for (const element of host.querySelectorAll<HTMLElement>(
      "button, span, input",
    ))
      expect(isFocusable(element)).toBe(false);
  });
});

describe("isShown", () => {
  it("tells a rendered element from one hidden by an ancestor or a closed details", () => {
    const host = mount(
      "<span>a</span><div hidden><span>b</span></div><details><summary>c</summary><span>d</span></details>",
    );
    const [shown, inHidden, inDetails] = host.querySelectorAll("span");
    expect(isShown(shown!)).toBe(true);
    expect(isShown(inHidden!)).toBe(false);
    expect(isShown(inDetails!)).toBe(false);
  });
});

describe("composeEventHandlers", () => {
  const event = (prevented: boolean) =>
    ({ defaultPrevented: prevented }) as SyntheticEvent;

  it("runs theirs, then ours", () => {
    const calls: string[] = [];
    composeEventHandlers(
      () => calls.push("theirs"),
      () => calls.push("ours"),
    )(event(false));
    expect(calls).toEqual(["theirs", "ours"]);
  });

  it("skips ours when theirs prevented the default", () => {
    const ours = vi.fn();
    composeEventHandlers(() => {}, ours)(event(true));
    expect(ours).not.toHaveBeenCalled();
  });

  it("runs ours alone when there's no handler of theirs", () => {
    const ours = vi.fn();
    composeEventHandlers(undefined, ours)(event(false));
    expect(ours).toHaveBeenCalledOnce();
  });
});
