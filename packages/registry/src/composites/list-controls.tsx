"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { getNodeText } from "@/lib/utils/dom";
import { clampNumber } from "@/lib/utils/number";
import type { SelectOption, Sort, SortDirection } from "@/lib/utils/scales";

/** How a list pages: `paged` jumps to a page by number, `cursor` moves from a cursor the API returned. */
export type ListPagingKind = "paged" | "cursor";
/** Which way a cursor list last moved: `forward` to the next page, `back` to the previous one, `last` to the end. */
export type ListCursorDirection = "forward" | "back" | "last";
/** When the search runs: `live` after a pause in typing, `submit` only on Enter or a button. */
export type ListSearchMode = "live" | "submit";
/** The `aria-sort` value for a sorted column header. */
export type ListAriaSort = "ascending" | "descending";

/**
 * Which state to show: `loading` while the first rows for these params are on their way,
 * `results` when there are rows, `no-matches` when the search or filters leave nothing,
 * and `empty` when there is nothing at all.
 */
export type ListControlsStatus = "loading" | "results" | "no-matches" | "empty";

/** The filters set, by key; a key that isn't set is absent, which means "all". */
export type ListFilterValues<TFilterKey extends string = string> = Readonly<
  Partial<Record<TFilterKey, string>>
>;

/** What a paged list fetches with: the page, its size, the sort, the search, and the filters. */
export type PagedListParams<TFilterKey extends string = string> = {
  /** The page to fetch, counted from 1. */
  page: number;
  /** How many rows a page holds. */
  pageSize: number;
  /** The sort option's `value`, or `""` for the API's own order. */
  sortBy: string;
  /** The sort's direction. */
  sortOrder: SortDirection;
  /** The search text, or `""` for no search. */
  search: string;
  /** The filters set, by key. A multi-choice filter's values are joined with `,`, with a comma inside a value escaped as `%2C`; read them with `getFilterValues`. */
  filters: ListFilterValues<TFilterKey>;
};

/** What a cursor list fetches with: the cursor and its direction, the page size, the sort, the search, and the filters. */
export type CursorListParams<TFilterKey extends string = string> = {
  /** How many rows a page holds. */
  pageSize: number;
  /** The sort option's `value`, or `""` for the API's own order. */
  sortBy: string;
  /** The sort's direction. */
  sortOrder: SortDirection;
  /** The search text, or `""` for no search. */
  search: string;
  /** The cursor the page starts from; `""` on the first page. */
  cursor: string;
  /** Which way the cursor moved; `""` on the first page. */
  direction: ListCursorDirection | "";
  /** The page reached, for display only: a cursor list can't jump to a page by number. */
  page: number;
  /** The total a previous page reported, carried so the API needn't count again. */
  total?: number;
  /** The filters set, by key. A multi-choice filter's values are joined with `,`, with a comma inside a value escaped as `%2C`; read them with `getFilterValues`. */
  filters: ListFilterValues<TFilterKey>;
};

/** What a list fetches with, paged or cursor. */
export type ListParams<TFilterKey extends string = string> =
  PagedListParams<TFilterKey> | CursorListParams<TFilterKey>;

/* Method syntax on purpose: it keeps an app's own action types (a router's, a URL
   hook's) assignable here without an adapter. */
/** The changes every list source makes to its state. Each should return to the first page, as the hook's own state does, except a search repeated unchanged. */
export type ListCommonActions<TFilterKey extends string = string> = {
  /** Sets how many rows a page holds. */
  setPageSize(pageSize: number): void;
  /** Sets the sort option and its direction. */
  setSort(sortBy: string, sortOrder: SortDirection): void;
  /** Called by a live search, once the reader pauses. */
  setSearch(value: string): void;
  /** Called by a search the reader runs themselves, with Enter or a button, or by clearing the box. */
  submitSearch(value: string): void;
  /** Sets one single-choice filter; `""` or the no-filter value clears it. */
  setFilter(key: TFilterKey, value: string): void;
  /** Sets several filters at once; keys left out keep their values. */
  setFilters(values: ListFilterValues<TFilterKey>): void;
  /** Sets a multi-choice filter's values; an empty list clears it. */
  setFilterValues(key: TFilterKey, values: readonly string[]): void;
  /** Clears the search and returns every filter to its default, keeping sort and page size. */
  clearFilters(): void;
  /** Returns everything to the list's starting state. */
  reset(): void;
};

/** A paged list source's actions: the common ones, plus moving to a page by number. */
export type PagedListActions<TFilterKey extends string = string> =
  ListCommonActions<TFilterKey> & {
    /** Moves to a page, counted from 1. */
    setPage(page: number): void;
  };

/**
 * A cursor list source's actions: the common ones, plus moving by cursor. `total` is the
 * count the API last reported, kept in the params so the next request can skip counting.
 */
export type CursorListActions<TFilterKey extends string = string> =
  ListCommonActions<TFilterKey> & {
    /** Moves to the first page, clearing the cursor. */
    goToFirst(): void;
    /** Moves to the last page, with `direction` set to `last` for the API to read. */
    goToLast(total?: number): void;
    /** Moves forward from the API's next cursor; a `null` cursor does nothing. */
    goToNext(cursor: string | null, total?: number): void;
    /** Moves back from the API's previous cursor; a `null` cursor does nothing. */
    goToPrevious(cursor: string | null, total?: number): void;
  };

/** How filter choices map to stored values, when the app's state source decides it. */
export type ListFilterSettings<TFilterKey extends string = string> = {
  /** The value that means "no filter", in place of the hook's `noFilterValue`. */
  noFilterValue: string;
  /** Each single-choice filter's starting value, in place of the filters' `defaultValue`. */
  filterDefaults: ListFilterValues<TFilterKey>;
};

/**
 * Paged list state the app owns, in the URL through its router or anywhere else. Shaped
 * so a paged list-params result from a URL-state hook passes in as it is.
 */
export type PagedListSource<TFilterKey extends string = string> = {
  /** The list's current state. */
  params: PagedListParams<TFilterKey>;
  /** The changes the hook calls; each one updates `params`. */
  actions: PagedListActions<TFilterKey>;
  /** True while a change is being applied, such as during a router transition. */
  isPending?: boolean;
  /** Whether the list differs from its defaults, when the source knows better than the hook. */
  isDirty?: boolean;
  /** How the source stores "no filter" and each filter's default. */
  filterSettings?: ListFilterSettings<TFilterKey>;
};

/**
 * Cursor list state the app owns, in the URL through its router or anywhere else. Shaped
 * so a cursor list-params result from a URL-state hook passes in as it is.
 */
export type CursorListSource<TFilterKey extends string = string> = {
  /** The list's current state. */
  params: CursorListParams<TFilterKey>;
  /** The changes the hook calls; each one updates `params`. */
  actions: CursorListActions<TFilterKey>;
  /** True while a change is being applied, such as during a router transition. */
  isPending?: boolean;
  /** Whether the list differs from its defaults, when the source knows better than the hook. */
  isDirty?: boolean;
  /** How the source stores "no filter" and each filter's default. */
  filterSettings?: ListFilterSettings<TFilterKey>;
};

/** List state the app owns, paged or cursor. The hook treats a source with `goToNext` in its actions as a cursor list. */
export type ListSource<TFilterKey extends string = string> =
  PagedListSource<TFilterKey> | CursorListSource<TFilterKey>;

/** One filter the list offers. */
export type ListControlsFilterConfig<TFilterKey extends string = string> = {
  /** The filter's key in `params.filters`. */
  key: TFilterKey;
  /** The filter's name, for its control and its chips. */
  label: string;
  /** The values the reader can choose from. */
  options: readonly SelectOption[];
  /** Lets the reader choose several values at once. They're stored in one string, which `getFilterValues` reads back. */
  multiple?: boolean;
  /**
   * Single-choice only: the "everything" choice's label, such as "All statuses".
   * @default "All"
   */
  allLabel?: string;
  /** Single-choice only: the value the list starts on and goes back to when it's cleared. It doesn't count as a filter, so it has no chip. */
  defaultValue?: string;
};

/** The search box the list offers. */
export type ListControlsSearchConfig = {
  /** The search box's accessible name. */
  label: string;
  /** Hint text inside the empty box. */
  placeholder?: string;
  /** The most characters the search takes; `0` means no limit. */
  maxLength?: number;
  /**
   * `live` searches after a pause in typing, `submit` only on Enter or a button.
   * @default "live"
   */
  mode?: ListSearchMode;
  /**
   * How long a live search waits after the last keystroke, in milliseconds.
   * @default 300
   */
  debounceMs?: number;
};

/** Cursor lists: the cursors from the API's latest response, passed to the source's actions. */
export type ListControlsCursors = {
  /** The cursor for the next page, or `null` on the last page. */
  next: string | null;
  /** The cursor for the previous page, or `null` on the first page. */
  previous: string | null;
};

/** What the fetched page reported, from the app or from the table that renders it. */
export type ListControlsData = {
  /** Rows on the current page. */
  pageRowCount?: number;
  /** Rows matched across every page; leave out when the API doesn't count. */
  totalCount?: number;
  /** Whether a further page exists, for an API that reports no total. */
  hasNextPage?: boolean;
  /** True while there are no rows yet for these params. */
  isLoading?: boolean;
};

/** What `useListControls` offers and starts from, plus what the fetched page reported. */
export type UseListControlsConfig<TFilterKey extends string = string> =
  ListControlsData & {
    /**
     * How the list pages: `paged` by page number, or `cursor` from a cursor your API returns. With a cursor `source`, pass `cursor` here too.
     * @default "paged"
     */
    paging?: ListPagingKind;
    /** The search box's name and settings. Leave it out for a list with no search. */
    search?: ListControlsSearchConfig;
    /** The filters, in the order their controls show. */
    filters?: readonly ListControlsFilterConfig<TFilterKey>[];
    /**
     * The value that means "no filter" in a single-choice filter. Change it only when "all" is one of your own values.
     * @default "all"
     */
    noFilterValue?: string;
    /** The choices for the sort menu, each `value` a name your API sorts by. Without them, the result's `sort` is `undefined`. */
    sortOptions?: readonly SelectOption[];
    /**
     * The sort the list starts with and returns to when a column's sort is cleared.
     * @default ""
     */
    defaultSortBy?: string;
    /**
     * The direction of `defaultSortBy`.
     * @default "asc"
     */
    defaultSortOrder?: SortDirection;
    /**
     * How many rows a page holds at the start.
     * @default 10
     */
    pageSize?: number;
    /** The page sizes the reader can choose from; empty offers no choice. */
    pageSizeOptions?: readonly number[];
    /**
     * The page size your API always returns, for one that ignores the size asked for.
     * The page count and the range use it, and no page size choice is offered.
     */
    apiPageSize?: number;
    /** The sort values whose first click sorts descending, such as a date or a price, so "newest first" takes one click. */
    sortDescFirst?: readonly string[];
    /** Cursor lists: the API's next and previous cursors, from its latest response. */
    cursors?: ListControlsCursors;
  };

/** What a search box needs, under the result's `search`. */
export type ListControlsSearch = {
  /** The search the list runs on. */
  value: string;
  /** What's typed, which runs ahead of `value` while a live search waits. */
  draft: string;
  /** Sets the draft, cut to `maxLength`; a live search runs after the pause. */
  onValueChange: (value: string) => void;
  /** Runs the search now. */
  submit: () => void;
  /** Empties the box and runs the empty search now. */
  clear: () => void;
  /** The configured mode, so a control can show a search button for `submit`. */
  mode: ListSearchMode;
  /** The search box's accessible name, from the config. */
  label: string;
  /** The placeholder, from the config. */
  placeholder: string | undefined;
  /** The character limit, or `undefined` for none. */
  maxLength: number | undefined;
};

/** What a single-choice filter's control needs. */
export type ListControlsSingleFilter<TFilterKey extends string = string> = {
  /** The filter's key in `params.filters`. */
  key: TFilterKey;
  /** The filter's name, from the config. */
  label: string;
  /** Always `false`, to tell it from a multi-choice filter. */
  multiple: false;
  /** The "everything" choice first, then the configured options. */
  options: SelectOption[];
  /** The chosen value, or the no-filter value when it isn't set. */
  value: string;
  /** Sets the filter; the no-filter value clears it. */
  onValueChange: (value: string) => void;
};

/** What a multi-choice filter's control needs. */
export type ListControlsMultiFilter<TFilterKey extends string = string> = {
  /** The filter's key in `params.filters`. */
  key: TFilterKey;
  /** The filter's name, from the config. */
  label: string;
  /** Always `true`, to tell it from a single-choice filter. */
  multiple: true;
  /** The configured options, with no "everything" choice. */
  options: SelectOption[];
  /** The chosen values. None chosen means all. */
  values: string[];
  /** Replaces the chosen values. */
  onValueChange: (values: string[]) => void;
  /** Adds a value, or removes it when it's already chosen, for a checkbox per option. */
  toggle: (value: string) => void;
};

/** A filter's control state, single-choice or multi-choice; check `multiple` to tell them apart. */
export type ListControlsFilter<TFilterKey extends string = string> =
  ListControlsSingleFilter<TFilterKey> | ListControlsMultiFilter<TFilterKey>;

/** One applied filter value, for a removable chip. */
export type ListControlsActiveFilter<TFilterKey extends string = string> = {
  /** The filter's key. */
  key: TFilterKey;
  /** The filter's name, such as "Market". */
  label: string;
  /** The applied value. */
  value: string;
  /** The value's option label, or the value itself when no option matches. */
  valueLabel: string;
  /** Removes this value: a multi-choice filter drops it, a single-choice filter returns to its default. */
  remove: () => void;
};

/** One column header's sort state, from `sort.getColumnSort`. */
export type ListControlsColumnSort = {
  /** The column's direction, or `null` when the list is sorted by another column. */
  direction: SortDirection | null;
  /** The header's `aria-sort`, or `undefined` on an unsorted column, so only the sorted one has it. */
  ariaSort: ListAriaSort | undefined;
  /** Unsorted, then ascending, then descending, then back to the list's default sort. */
  toggle: () => void;
};

/** What a sort menu or sortable headers need, under the result's `sort`. */
export type ListControlsSort = {
  /** The configured sort choices. */
  options: readonly SelectOption[];
  /** The sort in use, or `undefined` for the API's own order. */
  value: Sort | undefined;
  /** Sets the sort option and its direction. */
  onValueChange: (value: Sort) => void;
  /** Returns one column header's sort state and its toggle, given the column's id as a sort value. */
  getColumnSort: (columnId: string) => ListControlsColumnSort;
};

/** What a rows-per-page control needs. */
export type ListControlsPageSize = {
  /** Rows per page now. */
  pageSize: number;
  /** The configured choices; empty when the config offers none. */
  pageSizeOptions: readonly number[];
  /** Sets the page size and returns to the first page. */
  onPageSizeChange: (pageSize: number) => void;
};

/** What page-number controls need, for a paged list. */
export type ListControlsPagedPagination = ListControlsPageSize & {
  /** Always `paged`. */
  kind: "paged";
  /** The current page, counted from 1 and kept within `pageCount`. */
  page: number;
  /** How many pages there are, worked out from `totalCount` and the page size. */
  pageCount: number;
  /** False when the API reported no total, so `pageCount` is only "here, plus one if there's more". */
  isTotalKnown: boolean;
  /** Moves to a page, kept within `pageCount`. */
  onPageChange: (page: number) => void;
};

/** What first, previous, next, and last controls need, for a cursor list. */
export type ListControlsCursorPagination = ListControlsPageSize & {
  /** Always `cursor`. */
  kind: "cursor";
  /** The page reached, counted from 1, for display. */
  page: number;
  /** How many pages there are, or `null` until a total is known. */
  pageCount: number | null;
  /** Whether Previous can move, from the page and the API's previous cursor. */
  hasPreviousPage: boolean;
  /** Whether Next can move, from `hasNextPage`, the API's next cursor, or the total. */
  hasNextPage: boolean;
  /** Moves to the first page. */
  goToFirst: () => void;
  /** Moves back, when `hasPreviousPage`. */
  goToPrevious: () => void;
  /** Moves forward, when `hasNextPage`. */
  goToNext: () => void;
  /** Moves to the last page. */
  goToLast: () => void;
};

/** The result's `pagination`, paged or cursor; check `kind` to tell them apart. */
export type ListControlsPagination =
  ListControlsPagedPagination | ListControlsCursorPagination;

/** The pagination type for a paging kind, so a paged list's result needs no narrowing. */
export type ListControlsPaginationFor<TKind extends ListPagingKind> =
  TKind extends "cursor"
    ? ListControlsCursorPagination
    : ListControlsPagedPagination;

/** The params type for a paging kind, so a paged list's `params` needs no narrowing. */
export type ListParamsFor<
  TFilterKey extends string,
  TKind extends ListPagingKind,
> = TKind extends "cursor"
  ? CursorListParams<TFilterKey>
  : PagedListParams<TFilterKey>;

/** The rows on screen, for a "11–20 of 41" line. */
export type ListControlsRange = {
  /** The current page. */
  page: number;
  /** The first row on screen, counted from 1 across the whole list. */
  from: number;
  /** The last row on screen. */
  to: number;
  /** The rows across every page, or `null` when the API reported no total. */
  totalCount: number | null;
};

/** What `useListControls` returns: each control's state and handlers, and the params to fetch with. */
export type UseListControlsResult<
  TFilterKey extends string = string,
  TKind extends ListPagingKind = ListPagingKind,
> = {
  /** The search box's state, or `undefined` when the config has no `search`. */
  search: ListControlsSearch | undefined;
  /** Each configured filter's control state, in config order. */
  filters: ListControlsFilter<TFilterKey>[];
  /** One entry per applied filter value, for removable chips. */
  activeFilters: ListControlsActiveFilter<TFilterKey>[];
  /** The sort menu's and sortable headers' state. `undefined` when the config has no `sortOptions`. */
  sort: ListControlsSort | undefined;
  /** The page controls' state, for the list's paging kind. */
  pagination: ListControlsPaginationFor<TKind>;
  /** The rows on screen, or `null` when there are none. */
  range: ListControlsRange | null;
  /** Which state to show: loading, results, no matches, or empty. */
  status: ListControlsStatus;
  /** True when a search or a filter other than its default narrows the list. */
  isFiltered: boolean;
  /** True when anything but the page differs from the list's defaults. */
  isDirty: boolean;
  /** True while the app's source applies a change (a router transition). */
  isPending: boolean;
  /** Clears the search and returns every filter to its default, keeping the sort and page size. */
  clearFilters: () => void;
  /** Returns everything to the list's starting state. */
  reset: () => void;
  /** What the app fetches with. */
  params: ListParamsFor<TFilterKey, TKind>;
  /**
   * The same controls with `status`, `range`, and the page count worked out from
   * this data, for a table handed the rows after the hook ran.
   */
  withData: (
    data: ListControlsData,
  ) => UseListControlsResult<TFilterKey, TKind>;
};

const DEFAULT_DEBOUNCE_MS = 300;
const DEFAULT_ALL_LABEL = "All";
const DEFAULT_NO_FILTER_VALUE = "all";
const DEFAULT_PAGE_SIZE = 10;
const FILTER_VALUE_SEPARATOR = ",";
const ARIA_SORT: Record<SortDirection, ListAriaSort> = {
  asc: "ascending",
  desc: "descending",
};

/* A value's own `%` and `,` are escaped when joined, so a value holding a comma, such as
   "Ibadan, Oyo", comes back whole rather than as two values. */
const encodeFilterValue = (value: string) =>
  value.replace(/%/g, "%25").replace(/,/g, "%2C");
const decodeFilterValue = (value: string) =>
  value.replace(/%2C/gi, ",").replace(/%25/g, "%");

/** Reads a multi-choice filter's values from `params.filters`, split on `,` with any comma inside a value kept; empty when it isn't set. */
export function getFilterValues<TFilterKey extends string>(
  filters: ListFilterValues<TFilterKey>,
  key: TFilterKey,
): string[] {
  const raw = filters[key];
  if (!raw) return [];
  return raw
    .split(FILTER_VALUE_SEPARATOR)
    .map((value) => decodeFilterValue(value.trim()))
    .filter(Boolean);
}

function isCursorSource<TFilterKey extends string>(
  source: ListSource<TFilterKey>,
): source is CursorListSource<TFilterKey> {
  return "goToNext" in source.actions;
}

function areFiltersEqual(
  first: Readonly<Partial<Record<string, string>>>,
  second: Readonly<Partial<Record<string, string>>>,
): boolean {
  const firstKeys = Object.keys(first);
  return (
    firstKeys.length === Object.keys(second).length &&
    firstKeys.every((key) => first[key] === second[key])
  );
}

function getFilterDefaults<TFilterKey extends string>(
  filters: readonly ListControlsFilterConfig<TFilterKey>[],
): ListFilterValues<TFilterKey> {
  const defaults: Partial<Record<TFilterKey, string>> = {};
  for (const filter of filters) {
    if (!filter.multiple && filter.defaultValue !== undefined) {
      defaults[filter.key] = filter.defaultValue;
    }
  }
  return defaults;
}

type LocalListState<TFilterKey extends string> = {
  search: string;
  filters: ListFilterValues<TFilterKey>;
  sortBy: string;
  sortOrder: SortDirection;
  pageSize: number;
  page: number;
  cursor: string;
  direction: ListCursorDirection | "";
  total: number | undefined;
};

const FIRST_PAGE = {
  page: 1,
  cursor: "",
  direction: "",
  total: undefined,
} as const;

/* The state a list keeps when the app hands over none: useState, so it works in any
   React app with no router. */
function useLocalListSource<TFilterKey extends string>(
  config: UseListControlsConfig<TFilterKey>,
): ListSource<TFilterKey> {
  const noFilterValue = config.noFilterValue ?? DEFAULT_NO_FILTER_VALUE;
  const [initialState] = useState<LocalListState<TFilterKey>>(() => ({
    search: "",
    filters: getFilterDefaults(config.filters ?? []),
    sortBy: config.defaultSortBy ?? "",
    sortOrder: config.defaultSortOrder ?? "asc",
    pageSize: config.pageSize ?? DEFAULT_PAGE_SIZE,
    ...FIRST_PAGE,
  }));
  const [state, setState] = useState(initialState);

  // Anything that makes it a different list returns to page 1.
  const updateList = (patch: Partial<LocalListState<TFilterKey>>) =>
    setState((current) => ({ ...current, ...patch, ...FIRST_PAGE }));
  const setFilterValue = (key: TFilterKey, value: string) =>
    setState((current) => {
      const filters: Partial<Record<TFilterKey, string>> = {
        ...current.filters,
      };
      // "All" leaves the filter unset rather than storing the word.
      if (value === "" || value === noFilterValue) delete filters[key];
      else filters[key] = value;
      return { ...current, filters, ...FIRST_PAGE };
    });
  const submitSearch = (value: string) =>
    setState((current) =>
      current.search === value
        ? current
        : { ...current, search: value, ...FIRST_PAGE },
    );

  const common: ListCommonActions<TFilterKey> = {
    setPageSize: (pageSize) => updateList({ pageSize }),
    setSort: (sortBy, sortOrder) => updateList({ sortBy, sortOrder }),
    setSearch: submitSearch,
    submitSearch,
    setFilter: setFilterValue,
    setFilters: (values) =>
      setState((current) => {
        const filters: Partial<Record<TFilterKey, string>> = {
          ...current.filters,
        };
        /* Walked over the configured keys, so only known filters are written. */
        for (const { key } of config.filters ?? []) {
          if (!(key in values)) continue;
          const value = values[key];
          if (!value || value === noFilterValue) delete filters[key];
          else filters[key] = value;
        }
        return { ...current, filters, ...FIRST_PAGE };
      }),
    // Deduplicated, so a double click can't store `active,active`.
    setFilterValues: (key, values) =>
      setFilterValue(
        key,
        [...new Set(values.filter(Boolean))]
          .map(encodeFilterValue)
          .join(FILTER_VALUE_SEPARATOR),
      ),
    clearFilters: () =>
      updateList({ search: "", filters: initialState.filters }),
    reset: () => setState(initialState),
  };

  const { search, filters, sortBy, sortOrder, pageSize, page } = state;
  if (config.paging !== "cursor") {
    return {
      params: { page, pageSize, sortBy, sortOrder, search, filters },
      actions: {
        ...common,
        setPage: (nextPage) =>
          setState((current) => ({
            ...current,
            page: Math.max(1, Math.trunc(nextPage) || 1),
          })),
      },
    };
  }

  return {
    params: {
      pageSize,
      sortBy,
      sortOrder,
      search,
      cursor: state.cursor,
      direction: state.direction,
      page,
      total: state.total,
      filters,
    },
    actions: {
      ...common,
      goToFirst: () => setState((current) => ({ ...current, ...FIRST_PAGE })),
      goToLast: (total) =>
        setState((current) => ({
          ...current,
          cursor: "",
          direction: "last",
          page:
            total === undefined
              ? current.page
              : Math.max(1, Math.ceil(total / current.pageSize)),
          total,
        })),
      goToNext: (cursor, total) => {
        if (cursor === null) return;
        setState((current) => ({
          ...current,
          cursor,
          direction: "forward",
          page: current.page + 1,
          total,
        }));
      },
      goToPrevious: (cursor, total) => {
        if (cursor === null) return;
        setState((current) => ({
          ...current,
          cursor,
          direction: "back",
          page: Math.max(1, current.page - 1),
          total,
        }));
      },
    },
  };
}

/* What the result is built from; the page-dependent parts are worked out per data. */
type ListResultBase<TFilterKey extends string> = Omit<
  UseListControlsResult<TFilterKey>,
  "pagination" | "range" | "status" | "withData"
> & {
  list: ListSource<TFilterKey>;
  cursors: ListControlsCursors | undefined;
  pageSize: number;
  pageSizeControls: ListControlsPageSize;
};

/* Module-level, not a closure in the hook: `resolve` calls it again, and the React
   Compiler can't type a closure that refers to itself. */
function buildListResult<TFilterKey extends string>(
  base: ListResultBase<TFilterKey>,
  data: ListControlsData,
): UseListControlsResult<TFilterKey> {
  const { list, cursors, pageSize, pageSizeControls, ...shared } = base;
  const { pageRowCount, hasNextPage: reportedHasNext, isLoading } = data;
  const totalCount =
    data.totalCount ?? (isCursorSource(list) ? list.params.total : undefined);
  const isTotalKnown = totalCount !== undefined;

  let pagination: ListControlsPagination;
  let page: number;
  if (isCursorSource(list)) {
    const cursorActions = list.actions;
    const pageCount = isTotalKnown
      ? Math.max(1, Math.ceil(totalCount / pageSize))
      : null;
    const isLast = list.params.direction === "last";
    page =
      isLast && pageCount !== null
        ? pageCount
        : clampNumber(list.params.page, { min: 1, max: pageCount });
    const hasNextPage =
      !isLast &&
      (reportedHasNext ??
        (cursors
          ? cursors.next !== null
          : pageCount !== null && page < pageCount));
    const hasPreviousPage =
      (page > 1 || isLast) && (!cursors || cursors.previous !== null);
    pagination = {
      ...pageSizeControls,
      kind: "cursor",
      page,
      pageCount,
      hasPreviousPage,
      hasNextPage,
      goToFirst: () => cursorActions.goToFirst(),
      goToPrevious: () => {
        if (hasPreviousPage)
          cursorActions.goToPrevious(cursors?.previous ?? "", totalCount);
      },
      goToNext: () => {
        if (hasNextPage)
          cursorActions.goToNext(cursors?.next ?? "", totalCount);
      },
      goToLast: () => cursorActions.goToLast(totalCount),
    };
  } else {
    const pagedActions = list.actions;
    const pageCount = isTotalKnown
      ? Math.max(1, Math.ceil(totalCount / pageSize))
      : Math.max(1, list.params.page) + (reportedHasNext ? 1 : 0);
    // A filter that shrinks the list can leave the page past the end.
    page = clampNumber(list.params.page, { min: 1, max: pageCount });
    pagination = {
      ...pageSizeControls,
      kind: "paged",
      page,
      pageCount,
      isTotalKnown,
      onPageChange: (nextPage) =>
        pagedActions.setPage(
          clampNumber(Math.trunc(nextPage), { min: 1, max: pageCount }),
        ),
    };
  }

  const visibleCount = isTotalKnown
    ? Math.max(0, Math.min(page * pageSize, totalCount) - (page - 1) * pageSize)
    : (pageRowCount ?? 0);
  const from = (page - 1) * pageSize + 1;
  const range: ListControlsRange | null =
    visibleCount > 0
      ? {
          page,
          from,
          to: from + visibleCount - 1,
          totalCount: totalCount ?? null,
        }
      : null;

  const knownCount = totalCount ?? pageRowCount;
  const status: ListControlsStatus = isLoading
    ? "loading"
    : knownCount === undefined || knownCount > 0
      ? "results"
      : shared.isFiltered
        ? "no-matches"
        : "empty";

  return {
    ...shared,
    pagination,
    range,
    status,
    withData: (nextData) => buildListResult(base, { ...data, ...nextData }),
  };
}

/**
 * Everything a list's controls need from one state: search, filters, chips, sort, paging,
 * the "11–20 of 41" range, and a status for the empty states. Without `source` it keeps
 * that state itself; with one, such as the URL through your router, the app owns it.
 */
export function useListControls<TFilterKey extends string = string>(
  config: UseListControlsConfig<TFilterKey> & { paging: "cursor" },
  source?: CursorListSource<TFilterKey>,
): UseListControlsResult<TFilterKey, "cursor">;
export function useListControls<TFilterKey extends string = string>(
  config: UseListControlsConfig<TFilterKey> & { paging?: "paged" },
  source?: PagedListSource<TFilterKey>,
): UseListControlsResult<TFilterKey, "paged">;
export function useListControls<TFilterKey extends string = string>(
  config: UseListControlsConfig<TFilterKey>,
  source?: ListSource<TFilterKey>,
): UseListControlsResult<TFilterKey> {
  // Called either way, as hooks must be; unused while the app owns the state.
  const localSource = useLocalListSource(config);
  const list = source ?? localSource;
  const { params, actions } = list;
  const isPending = list.isPending ?? false;

  const {
    search: searchConfig,
    filters: filterConfigs = [],
    sortOptions = [],
    pageSizeOptions = [],
    cursors,
  } = config;
  const searchMode = searchConfig?.mode ?? "live";
  const debounceMs = searchConfig?.debounceMs ?? DEFAULT_DEBOUNCE_MS;
  /* 0 means no limit, as in @timonwa/react-hooks: a search box that takes nothing is never meant. */
  const searchMaxLength = searchConfig?.maxLength || undefined;
  const defaultSortBy = config.defaultSortBy ?? "";
  const defaultSortOrder = config.defaultSortOrder ?? "asc";
  const noFilterValue =
    list.filterSettings?.noFilterValue ??
    config.noFilterValue ??
    DEFAULT_NO_FILTER_VALUE;
  const filterDefaults =
    list.filterSettings?.filterDefaults ?? getFilterDefaults(filterConfigs);

  // The search box's draft. It resets when the list's search changes from
  // elsewhere (Back, a reset), but not when the list only catches up with a
  // search sent from here — that would drop letters typed in the meantime.
  const [draft, setDraft] = useState(params.search);
  const [sentSearch, setSentSearch] = useState(params.search);
  const [seenSearch, setSeenSearch] = useState(params.search);
  if (params.search !== seenSearch) {
    setSeenSearch(params.search);
    if (params.search !== sentSearch) setDraft(params.search);
  }

  // An effect event, so a new actions object each render doesn't restart the pause.
  const sendLiveSearch = useEffectEvent((value: string) => {
    setSentSearch(value);
    actions.setSearch(value);
  });
  const isLiveSearch = searchConfig !== undefined && searchMode === "live";
  useEffect(() => {
    if (!isLiveSearch || draft === params.search) return;
    const timer = setTimeout(() => sendLiveSearch(draft), debounceMs);
    return () => clearTimeout(timer);
  }, [isLiveSearch, draft, params.search, debounceMs]);

  const sendSearch = (value: string) => {
    setSentSearch(value);
    actions.submitSearch(value);
  };

  const search: ListControlsSearch | undefined = searchConfig && {
    value: params.search,
    draft,
    onValueChange: (value) =>
      setDraft(
        searchMaxLength === undefined ? value : value.slice(0, searchMaxLength),
      ),
    submit: () => sendSearch(draft),
    clear: () => {
      setDraft("");
      sendSearch("");
    },
    mode: searchMode,
    label: searchConfig.label,
    placeholder: searchConfig.placeholder,
    maxLength: searchMaxLength,
  };

  const filterValues: ListFilterValues<TFilterKey> = params.filters;
  const filters: ListControlsFilter<TFilterKey>[] = [];
  const activeFilters: ListControlsActiveFilter<TFilterKey>[] = [];
  for (const filter of filterConfigs) {
    const getValueLabel = (value: string) =>
      getNodeText(
        filter.options.find((option) => option.value === value)?.label ?? value,
      );
    if (filter.multiple) {
      const values = getFilterValues(filterValues, filter.key);
      const changeValues = (nextValues: readonly string[]) =>
        actions.setFilterValues(filter.key, nextValues);
      const getValuesWithout = (removed: string) =>
        values.filter((value) => value !== removed);
      filters.push({
        key: filter.key,
        label: filter.label,
        multiple: true,
        options: [...filter.options],
        values,
        onValueChange: changeValues,
        toggle: (value) =>
          changeValues(
            values.includes(value)
              ? getValuesWithout(value)
              : [...values, value],
          ),
      });
      for (const value of values) {
        activeFilters.push({
          key: filter.key,
          label: filter.label,
          value,
          valueLabel: getValueLabel(value),
          remove: () => changeValues(getValuesWithout(value)),
        });
      }
      continue;
    }
    const filterDefault = filterDefaults[filter.key] ?? noFilterValue;
    const value = filterValues[filter.key] ?? noFilterValue;
    filters.push({
      key: filter.key,
      label: filter.label,
      multiple: false,
      options: [
        { value: noFilterValue, label: filter.allLabel ?? DEFAULT_ALL_LABEL },
        ...filter.options,
      ],
      value,
      onValueChange: (nextValue) => actions.setFilter(filter.key, nextValue),
    });
    // A chip only for a real narrowing — not "all", and not the filter's own default.
    if (value !== noFilterValue && value !== filterDefault) {
      activeFilters.push({
        key: filter.key,
        label: filter.label,
        value,
        valueLabel: getValueLabel(value),
        remove: () => actions.setFilter(filter.key, filterDefault),
      });
    }
  }

  const sort: ListControlsSort | undefined =
    sortOptions.length === 0
      ? undefined
      : {
          options: sortOptions,
          value: params.sortBy
            ? { columnId: params.sortBy, direction: params.sortOrder }
            : undefined,
          onValueChange: (value) =>
            actions.setSort(value.columnId, value.direction),
          getColumnSort: (columnId) => {
            const direction =
              params.sortBy === columnId ? params.sortOrder : null;
            /* A column listed in `sortDescFirst` starts descending, then ascending. */
            const first: SortDirection = config.sortDescFirst?.includes(
              columnId,
            )
              ? "desc"
              : "asc";
            const second: SortDirection = first === "asc" ? "desc" : "asc";
            return {
              direction,
              ariaSort: direction ? ARIA_SORT[direction] : undefined,
              toggle: () => {
                if (direction === null) {
                  actions.setSort(columnId, first);
                } else if (direction === first) {
                  actions.setSort(columnId, second);
                } else if (columnId === defaultSortBy) {
                  // On the fallback column, cleared and current are one state, so cycle instead.
                  actions.setSort(columnId, first);
                } else {
                  actions.setSort(defaultSortBy, defaultSortOrder);
                }
              },
            };
          },
        };

  const isFiltered = params.search !== "" || activeFilters.length > 0;
  const isDirty =
    list.isDirty ??
    (params.pageSize !== (config.pageSize ?? DEFAULT_PAGE_SIZE) ||
      params.sortBy !== defaultSortBy ||
      params.sortOrder !== defaultSortOrder ||
      params.search !== "" ||
      !areFiltersEqual(params.filters, filterDefaults));

  /* An API that fixes its own page size decides the pages, and the reader gets no choice. */
  const pageSizeControls: ListControlsPageSize = {
    pageSize: config.apiPageSize ?? params.pageSize,
    pageSizeOptions: config.apiPageSize === undefined ? pageSizeOptions : [],
    onPageSizeChange: (pageSize) => actions.setPageSize(pageSize),
  };
  const pageSize = Math.max(1, config.apiPageSize ?? params.pageSize);

  const clearDraft = () => {
    setDraft("");
    setSentSearch("");
  };

  return buildListResult(
    {
      list,
      cursors,
      pageSize,
      pageSizeControls,
      search,
      filters,
      activeFilters,
      sort,
      isFiltered,
      isDirty,
      isPending,
      clearFilters: () => {
        clearDraft();
        actions.clearFilters();
      },
      reset: () => {
        clearDraft();
        actions.reset();
      },
      params,
    },
    {
      pageRowCount: config.pageRowCount,
      totalCount: config.totalCount,
      hasNextPage: config.hasNextPage,
      isLoading: config.isLoading,
    },
  );
}
