import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getFilterValues,
  useListControls,
  type CursorListSource,
  type UseListControlsConfig,
} from "@/ui/composites/list-controls";

/* Tells React these updates are wrapped in act, so it doesn't warn and flushes them. */
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/* A minimal renderHook: no testing library is installed, and React 19's act is enough. */
function renderHook<Result>(useHook: () => Result) {
  const container = document.createElement("div");
  const root = createRoot(container);
  const latest: { current: Result | undefined } = { current: undefined };
  function Probe() {
    latest.current = useHook();
    return null;
  }
  act(() => root.render(createElement(Probe)));
  cleanups.push(() => act(() => root.unmount()));
  return {
    get result() {
      if (latest.current === undefined) throw new Error("Hook did not render");
      return latest.current;
    },
  };
}

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  vi.useRealTimers();
});

const STATUS = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
];
const COLORS = [
  { value: "indigo", label: "Indigo" },
  { value: "kola", label: "Kola" },
  { value: "camwood", label: "Camwood" },
];
const CONFIG: UseListControlsConfig<"status" | "color"> & { paging?: "paged" } =
  {
    search: { label: "Search palettes", mode: "submit" },
    filters: [
      {
        key: "status",
        label: "Status",
        options: STATUS,
        defaultValue: "active",
      },
      { key: "color", label: "Color", options: COLORS, multiple: true },
    ],
    sortOptions: [
      { value: "name", label: "Name" },
      { value: "installs", label: "Installs" },
    ],
    defaultSortBy: "name",
    pageSize: 10,
    totalCount: 95,
  };

type PagedList = ReturnType<typeof useListControls<"status" | "color">>;

function getSingle(list: PagedList, key: "status" | "color") {
  const filter = list.filters.find((item) => item.key === key);
  if (!filter || filter.multiple)
    throw new Error(`No single-choice ${key} filter`);
  return filter;
}

function getMulti(list: PagedList, key: "status" | "color") {
  const filter = list.filters.find((item) => item.key === key);
  if (!filter || !filter.multiple)
    throw new Error(`No multi-choice ${key} filter`);
  return filter;
}

describe("useListControls — paging", () => {
  it("returns to page 1 when the search, a filter or the page size changes", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    const goToPage3 = () => {
      if (hook.result.pagination.kind !== "paged") throw new Error("paged");
      const { onPageChange } = hook.result.pagination;
      act(() => onPageChange(3));
      expect(hook.result.params.page).toBe(3);
    };

    goToPage3();
    act(() => hook.result.search?.onValueChange("kola"));
    act(() => hook.result.search?.submit());
    expect(hook.result.params.page).toBe(1);

    goToPage3();
    act(() => getMulti(hook.result, "color").onValueChange(["indigo"]));
    expect(hook.result.params.page).toBe(1);

    goToPage3();
    act(() => hook.result.pagination.onPageSizeChange(20));
    expect(hook.result.params.page).toBe(1);
  });

  it("keeps the page when the same search is submitted again", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    act(() => hook.result.search?.onValueChange("kola"));
    act(() => hook.result.search?.submit());
    if (hook.result.pagination.kind !== "paged") throw new Error("paged");
    const { onPageChange } = hook.result.pagination;
    act(() => onPageChange(2));
    act(() => hook.result.search?.submit());
    expect(hook.result.params.page).toBe(2);
  });

  it("works out the range line from the page and the total", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    expect(hook.result.range).toEqual({
      page: 1,
      from: 1,
      to: 10,
      totalCount: 95,
    });
    if (hook.result.pagination.kind !== "paged") throw new Error("paged");
    const { onPageChange } = hook.result.pagination;
    act(() => onPageChange(10));
    expect(hook.result.range).toEqual({
      page: 10,
      from: 91,
      to: 95,
      totalCount: 95,
    });
  });

  it("clamps a page past the end into range", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    if (hook.result.pagination.kind !== "paged") throw new Error("paged");
    const { onPageChange } = hook.result.pagination;
    act(() => onPageChange(99));
    expect(hook.result.params.page).toBe(10);
  });
});

describe("useListControls — filters and chips", () => {
  it("keeps a comma inside a multi-choice value, so it comes back whole (#173)", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    const color = hook.result.filters.find((item) => item.key === "color");
    if (!color?.multiple) throw new Error("No multi-choice color filter");
    act(() => color.onValueChange(["Indigo, deep", "Kola", "50% camwood"]));
    expect(getFilterValues(hook.result.params.filters, "color")).toEqual([
      "Indigo, deep",
      "Kola",
      "50% camwood",
    ]);
  });

  it("makes no chip for a filter on its default or on All", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    expect(hook.result.activeFilters).toEqual([]);
    expect(hook.result.isFiltered).toBe(false);
    const status = getSingle(hook.result, "status");
    expect(status.value).toBe("active");
    expect(status.options[0]).toEqual({ value: "all", label: "All" });
    act(() => status.onValueChange("all"));
    expect(hook.result.activeFilters).toEqual([]);
    /* "All" leaves the value unset rather than storing the word. */
    expect(hook.result.params.filters).not.toHaveProperty("status", "all");
  });

  it("makes a chip for a real narrowing, and its remove goes back to the default", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    const status = getSingle(hook.result, "status");
    act(() => status.onValueChange("paused"));
    expect(hook.result.activeFilters).toMatchObject([
      { key: "status", label: "Status", value: "paused", valueLabel: "Paused" },
    ]);
    const [chip] = hook.result.activeFilters;
    act(() => chip?.remove());
    expect(hook.result.activeFilters).toEqual([]);
    expect(getSingle(hook.result, "status").value).toBe("active");
  });

  it("toggles values in a multi-choice filter, one chip per value", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    const toggle = (value: string) => {
      const color = getMulti(hook.result, "color");
      act(() => color.toggle(value));
    };
    toggle("indigo");
    toggle("kola");
    expect(hook.result.activeFilters.map((chip) => chip.valueLabel)).toEqual([
      "Indigo",
      "Kola",
    ]);
    toggle("indigo");
    expect(hook.result.activeFilters.map((chip) => chip.value)).toEqual([
      "kola",
    ]);
  });

  it("clears search and filters together, back to the defaults", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    act(() => hook.result.search?.onValueChange("kola"));
    act(() => hook.result.search?.submit());
    act(() => getMulti(hook.result, "color").onValueChange(["camwood"]));
    expect(hook.result.isFiltered).toBe(true);
    act(() => hook.result.clearFilters());
    expect(hook.result.isFiltered).toBe(false);
    expect(hook.result.search?.draft).toBe("");
  });
});

describe("useListControls — apiPageSize", () => {
  it("pages by the API's own size and offers no size choice", () => {
    const hook = renderHook(() =>
      useListControls({
        ...CONFIG,
        pageSize: 10,
        pageSizeOptions: [10, 20],
        apiPageSize: 25,
      }),
    );
    const { pagination } = hook.result;
    if (pagination.kind !== "paged") throw new Error("paged");
    expect(pagination.pageSize).toBe(25);
    expect(pagination.pageSizeOptions).toEqual([]);
    /* 95 rows at 25 a page is four pages, not ten. */
    expect(pagination.pageCount).toBe(4);
  });
});

describe("useListControls — sort", () => {
  it("cycles a column unsorted → ascending → descending → back to the default", () => {
    const hook = renderHook(() => useListControls(CONFIG));
    const column = () => hook.result.sort?.getColumnSort("installs");
    expect(column()?.ariaSort).toBeUndefined();
    act(() => column()?.toggle());
    expect(column()?.ariaSort).toBe("ascending");
    act(() => column()?.toggle());
    expect(column()?.ariaSort).toBe("descending");
    act(() => column()?.toggle());
    expect(column()?.direction).toBeNull();
    expect(hook.result.sort?.value).toEqual({
      columnId: "name",
      direction: "asc",
    });
    /* A sort menu sets the same value in one step, and the params follow. */
    const byInstalls = { columnId: "installs", direction: "desc" } as const;
    act(() => hook.result.sort?.onValueChange(byInstalls));
    expect(hook.result.sort?.value).toEqual(byInstalls);
    expect(hook.result.params.sortBy).toBe("installs");
    expect(hook.result.params.sortOrder).toBe("desc");
  });

  it("starts a column listed in sortDescFirst descending, so newest first takes one click", () => {
    const hook = renderHook(() =>
      useListControls({ ...CONFIG, sortDescFirst: ["installs"] }),
    );
    const column = () => hook.result.sort?.getColumnSort("installs");
    act(() => column()?.toggle());
    expect(column()?.direction).toBe("desc");
    act(() => column()?.toggle());
    expect(column()?.direction).toBe("asc");
    act(() => column()?.toggle());
    expect(column()?.direction).toBeNull();
  });
});

describe("useListControls — status", () => {
  it("says loading, results, empty or no-matches", () => {
    const loading = renderHook(() =>
      useListControls({ ...CONFIG, isLoading: true }),
    );
    expect(loading.result.status).toBe("loading");

    const results = renderHook(() => useListControls(CONFIG));
    expect(results.result.status).toBe("results");

    const empty = renderHook(() =>
      useListControls({ ...CONFIG, totalCount: 0 }),
    );
    expect(empty.result.status).toBe("empty");

    const filtered = renderHook(() =>
      useListControls({ ...CONFIG, totalCount: 0 }),
    );
    act(() => getMulti(filtered.result, "color").onValueChange(["kola"]));
    expect(filtered.result.status).toBe("no-matches");
  });

  it("takes the page's data late through withData", () => {
    const hook = renderHook(() =>
      useListControls({ ...CONFIG, totalCount: undefined }),
    );
    const resolved = hook.result.withData({ pageRowCount: 0, totalCount: 0 });
    expect(resolved.status).toBe("empty");
    expect(resolved.range).toBeNull();
  });
});

describe("useListControls — live search", () => {
  it("sends the draft after a pause, not on every keystroke", () => {
    vi.useFakeTimers();
    const hook = renderHook(() =>
      useListControls({
        ...CONFIG,
        search: { label: "Search palettes", mode: "live", debounceMs: 300 },
      }),
    );
    act(() => hook.result.search?.onValueChange("ko"));
    act(() => hook.result.search?.onValueChange("kola"));
    expect(hook.result.params.search).toBe("");
    act(() => vi.advanceTimersByTime(300));
    expect(hook.result.params.search).toBe("kola");
  });

  it("cuts the draft at maxLength, and reads 0 as no limit", () => {
    const draftWith = (maxLength: number) => {
      const hook = renderHook(() =>
        useListControls({
          ...CONFIG,
          search: { label: "Search palettes", maxLength },
        }),
      );
      act(() => hook.result.search?.onValueChange("camwood"));
      return hook.result.search?.draft;
    };
    expect(draftWith(4)).toBe("camw");
    expect(draftWith(0)).toBe("camwood");
  });
});

describe("useListControls — controlled source", () => {
  function makeCursorSource(): CursorListSource<"status"> {
    return {
      params: {
        pageSize: 10,
        sortBy: "name",
        sortOrder: "asc",
        search: "",
        cursor: "",
        direction: "",
        page: 1,
        total: 35,
        filters: {},
      },
      actions: {
        setPageSize: vi.fn(),
        setSort: vi.fn(),
        setSearch: vi.fn(),
        submitSearch: vi.fn(),
        setFilter: vi.fn(),
        setFilters: vi.fn(),
        setFilterValues: vi.fn(),
        clearFilters: vi.fn(),
        reset: vi.fn(),
        goToFirst: vi.fn(),
        goToPrevious: vi.fn(),
        goToNext: vi.fn(),
        goToLast: vi.fn(),
      },
    };
  }

  it("calls the app's actions instead of keeping state itself", () => {
    const source = makeCursorSource();
    const hook = renderHook(() =>
      useListControls(
        {
          paging: "cursor",
          filters: [{ key: "status", label: "Status", options: STATUS }],
          cursors: { next: "cursor-2", previous: null },
        },
        source,
      ),
    );
    const status = hook.result.filters[0];
    if (!status || status.multiple) throw new Error("single");
    act(() => status.onValueChange("paused"));
    expect(source.actions.setFilter).toHaveBeenCalledWith("status", "paused");
    /* Nothing local changed: the app's params are the truth. */
    expect(hook.result.params.filters).toEqual({});
  });

  it("moves a cursor list with the API's cursors and the known total", () => {
    const renderPage = (
      page: number,
      cursors: { next: string | null; previous: string | null },
    ) => {
      const source = makeCursorSource();
      source.params.page = page;
      const hook = renderHook(() =>
        useListControls({ paging: "cursor", cursors }, source),
      );
      const { pagination } = hook.result;
      if (pagination.kind !== "cursor") throw new Error("cursor");
      return { pagination, actions: source.actions };
    };

    const first = renderPage(1, { next: "cursor-2", previous: null });
    expect(first.pagination.pageCount).toBe(4);
    expect(first.pagination.hasPreviousPage).toBe(false);
    expect(first.pagination.hasNextPage).toBe(true);
    act(() => first.pagination.goToNext());
    expect(first.actions.goToNext).toHaveBeenCalledWith("cursor-2", 35);
    /* No previous cursor, so Previous does nothing rather than send an empty one. */
    act(() => first.pagination.goToPrevious());
    expect(first.actions.goToPrevious).not.toHaveBeenCalled();

    const second = renderPage(2, { next: null, previous: "cursor-1" });
    act(() => second.pagination.goToPrevious());
    expect(second.actions.goToPrevious).toHaveBeenCalledWith("cursor-1", 35);
    act(() => second.pagination.goToNext());
    expect(second.actions.goToNext).not.toHaveBeenCalled();
    act(() => second.pagination.goToFirst());
    expect(second.actions.goToFirst).toHaveBeenCalledOnce();
    act(() => second.pagination.goToLast());
    expect(second.actions.goToLast).toHaveBeenCalledWith(35);
  });
});

describe("useListControls — its own cursor state", () => {
  function renderCursorList(totalCount?: number) {
    return renderHook(() =>
      useListControls({
        paging: "cursor",
        pageSize: 10,
        totalCount,
        cursors: { next: "cursor-next", previous: "cursor-previous" },
      }),
    );
  }

  it("counts pages as it moves, and never below the first", () => {
    const hook = renderCursorList(95);
    act(() => hook.result.pagination.goToNext());
    expect(hook.result.params).toMatchObject({
      page: 2,
      cursor: "cursor-next",
      direction: "forward",
      total: 95,
    });
    act(() => hook.result.pagination.goToPrevious());
    expect(hook.result.params).toMatchObject({
      page: 1,
      cursor: "cursor-previous",
      direction: "back",
    });
    /* On the first page there's nothing before, whatever cursor the API sent. */
    act(() => hook.result.pagination.goToPrevious());
    expect(hook.result.params.page).toBe(1);
    expect(hook.result.pagination.hasPreviousPage).toBe(false);
  });

  it("works out the last page from the total, and goes back to the first", () => {
    const hook = renderCursorList(95);
    act(() => hook.result.pagination.goToLast());
    expect(hook.result.params).toMatchObject({
      page: 10,
      cursor: "",
      direction: "last",
    });
    expect(hook.result.pagination.hasNextPage).toBe(false);
    act(() => hook.result.pagination.goToFirst());
    expect(hook.result.params).toMatchObject({ page: 1, direction: "" });
  });

  it("keeps its page number at the end when no total is known", () => {
    const hook = renderCursorList();
    act(() => hook.result.pagination.goToLast());
    expect(hook.result.params).toMatchObject({ page: 1, direction: "last" });
    expect(hook.result.pagination.pageCount).toBeNull();
    expect(hook.result.pagination.hasPreviousPage).toBe(true);
  });
});
