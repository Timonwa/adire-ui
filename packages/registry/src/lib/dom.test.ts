import { createElement, type SyntheticEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  composeEventHandlers,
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
