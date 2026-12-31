import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { usePaging, type PagingProps } from "@/ui/composites/paging";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/* A renderHook that can render again with new arguments, as a host does when its page or rows change. */
function renderPaging(items: number[], props: PagingProps) {
  const container = document.createElement("div");
  const root = createRoot(container);
  const latest: { current: ReturnType<typeof usePaging<number>> | undefined } =
    { current: undefined };
  function Probe(args: { items: number[]; props: PagingProps }) {
    latest.current = usePaging(args.items, args.props);
    return null;
  }
  const render = (nextItems: number[], nextProps: PagingProps) =>
    act(() =>
      root.render(createElement(Probe, { items: nextItems, props: nextProps })),
    );
  render(items, props);
  cleanups.push(() => act(() => root.unmount()));
  return {
    get result() {
      if (!latest.current) throw new Error("Hook did not render");
      return latest.current;
    },
    rerender: render,
  };
}

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

const rows = (from: number, count: number) =>
  Array.from({ length: count }, (_, index) => from + index);

describe("usePaging range", () => {
  it("writes the span of the page on screen", () => {
    const { result } = renderPaging(rows(1, 41), { pageSize: 10 });
    expect(result.range).toBe("1–10 of 41");
  });

  it("shows no span for a server page with no rows, never 11–10 (#166)", () => {
    const { result } = renderPaging([], {
      page: 2,
      pageSize: 10,
      totalCount: 10,
    });
    expect(result.from).toBe(0);
    expect(result.to).toBe(0);
    expect(result.range).toBe("0 of 10");
  });

  it("never runs past the total while the last page still shows the rows before it", () => {
    const { result } = renderPaging(rows(1, 4), {
      page: 2,
      pageSize: 4,
      totalCount: 5,
    });
    expect(result.to).toBe(5);
    expect(result.range).toBe("5–5 of 5");
  });
});

describe("usePaging announcement", () => {
  it("announces the range once the requested page's rows arrive", () => {
    const paging = renderPaging(rows(1, 10), {
      page: 1,
      pageSize: 10,
      totalCount: 30,
    });
    act(() => paging.result.setPage(2));
    expect(paging.result.announcement).toBe("");
    paging.rerender(rows(11, 10), { page: 2, pageSize: 10, totalCount: 30 });
    expect(paging.result.announcement).toBe("11–20 of 30");
  });

  it("drops a move the host never finished, so later rows aren't announced as it (#167)", () => {
    const paging = renderPaging(rows(1, 10), {
      page: 1,
      pageSize: 10,
      totalCount: 30,
    });
    act(() => paging.result.setPage(2));
    /* The host resets to page 3 instead, with the same rows still showing. */
    paging.rerender(rows(1, 10), { page: 3, pageSize: 10, totalCount: 30 });
    /* Then its rows change for another reason: nothing is announced for the old move. */
    paging.rerender(rows(21, 10), { page: 3, pageSize: 10, totalCount: 30 });
    expect(paging.result.announcement).toBe("");
  });
});
