import { act, createElement, useRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  useControllableState,
  useFormReset,
  useRangeMessage,
  type RangeMessage,
} from "@/lib/utils/state";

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

/* A form on the page, with a field inside it that uses the hooks. */
function renderInForm(Field: () => ReturnType<typeof createElement>) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() =>
    root.render([
      createElement("form", { key: "own" }, createElement(Field)),
      createElement("form", { key: "other" }),
    ]),
  );
  cleanups.push(() => {
    act(() => root.unmount());
    container.remove();
  });
  const [own, other] = container.querySelectorAll("form");
  if (!own || !other) throw new Error("Forms did not render");
  const reset = (form: HTMLFormElement) =>
    act(async () => {
      form.reset();
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  return { own, other, reset };
}

describe("useControllableState with resetWith", () => {
  function renderField(
    value: string[] | undefined,
    onValueChange: (value: string[]) => void,
  ) {
    const latest: { set?: (next: string[]) => void; value?: string[] } = {};
    const form = renderInForm(function Field() {
      const ref = useRef<HTMLSpanElement>(null);
      const [current, set] = useControllableState(value, {
        defaultValue: ["indigo"],
        onValueChange,
        resetWith: ref,
      });
      latest.value = current;
      latest.set = set;
      return createElement("span", { ref });
    });
    return { ...form, latest };
  }

  it("goes back to defaultValue when its own form is reset, and to no other", async () => {
    const onValueChange = vi.fn();
    const { own, other, reset, latest } = renderField(undefined, onValueChange);
    act(() => latest.set?.(["kola"]));
    await reset(other);
    expect(latest.value).toEqual(["kola"]);
    await reset(own);
    expect(latest.value).toEqual(["indigo"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["indigo"]);
    /* The same items again are no change, so a second reset is quiet. */
    await reset(own);
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("asks the caller for the first value when the caller controls it", async () => {
    const onValueChange = vi.fn();
    const { own, reset } = renderField(["wax"], onValueChange);
    await reset(own);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stays put when your code cancels the reset", async () => {
    const { own, reset, latest } = renderField(undefined, vi.fn());
    act(() => latest.set?.(["kola"]));
    own.addEventListener("reset", (event) => event.preventDefault());
    await reset(own);
    expect(latest.value).toEqual(["kola"]);
  });
});

describe("useFormReset", () => {
  it("runs after the browser has reset its own fields", async () => {
    const seen: string[] = [];
    const { own, reset } = renderInForm(function Field() {
      const ref = useRef<HTMLInputElement>(null);
      useFormReset(ref, () => seen.push(ref.current?.value ?? ""));
      return createElement("input", { ref, defaultValue: "indigo" });
    });
    const input = own.querySelector("input");
    if (!input) throw new Error("No input");
    input.value = "kola";
    await reset(own);
    expect(seen).toEqual(["indigo"]);
  });
});

describe("useRangeMessage", () => {
  function renderField(props: { value: string; min?: string; max?: string }) {
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    const latest: { current?: RangeMessage } = {};
    function Probe(given: { value: string; min?: string; max?: string }) {
      const ref = useRef<HTMLInputElement>(null);
      latest.current = useRangeMessage(ref, given);
      return createElement("input", {
        ...given,
        ref,
        type: "time",
        onChange: () => {},
      });
    }
    const render = (next: typeof props) =>
      act(() => root.render(createElement(Probe, next)));
    render(props);
    cleanups.push(() => {
      act(() => root.unmount());
      container.remove();
    });
    return {
      render,
      check: () => act(() => latest.current?.checkRange()),
      get message() {
        return latest.current?.rangeMessage;
      },
    };
  }

  it("says nothing until it's asked, then gives the browser's message", () => {
    const field = renderField({ value: "22:00", max: "18:00" });
    expect(field.message).toBeUndefined();
    field.check();
    expect(field.message).toBeTruthy();
  });

  it("finds nothing wrong at the ends of the range", () => {
    const field = renderField({ value: "18:00", min: "08:00", max: "18:00" });
    field.check();
    expect(field.message).toBeUndefined();
  });

  it("drops the message when the app changes the value or the range", () => {
    const field = renderField({ value: "22:00", max: "18:00" });
    field.check();
    field.render({ value: "12:00", max: "18:00" });
    expect(field.message).toBeUndefined();
    field.render({ value: "22:00", max: "18:00" });
    field.check();
    field.render({ value: "22:00", max: "23:00" });
    expect(field.message).toBeUndefined();
  });
});
