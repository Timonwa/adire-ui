"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { clampNumber } from "@/lib/utils/number";

export type ListSortOrder = "asc" | "desc";
export type ListPagingKind = "paged" | "cursor";
export type ListCursorDirection = "forward" | "back" | "last";
export type ListSearchMode = "live" | "submit";
export type ListAriaSort = "ascending" | "descending";

/**
 * `loading` while the first rows for these params are on their way; `no-matches`
 * when the search or filters leave nothing; `empty` when there is nothing at all.
 */
export type ListControlsStatus = "loading" | "results" | "no-matches" | "empty";

/** The filters set, by key; a key that isn't set is absent, which means "all". */
export type ListFilterValues<TFilterKey extends string = string> = Readonly<
  Partial<Record<TFilterKey, string>>
>;

export type PagedListParams<TFilterKey extends string = string> = {
  /** 1-based. */
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: ListSortOrder;
  search: string;
  filters: ListFilterValues<TFilterKey>;
};

export type CursorListParams<TFilterKey extends string = string> = {
  limit: number;
  sortBy: string;
  sortOrder: ListSortOrder;
  search: string;
  /** The cursor the page starts from; `""` on the first page. */
  cursor: string;
  /** Which way the cursor moved; `""` on the first page. */
  direction: ListCursorDirection | "";
  /** The page reached, for display only: a cursor list can't jump to a page by number. */
  page: number;
  /** The total a previous page reported, carried so the API needn't count again. */
  total?: number;
  filters: ListFilterValues<TFilterKey>;
};

export type ListParams<TFilterKey extends string = string> =
  PagedListParams<TFilterKey> | CursorListParams<TFilterKey>;

/* Method syntax on purpose: it keeps an app's own action types (a router's, a URL
   hook's) assignable here without an adapter. */
export type ListCommonActions<TFilterKey extends string = string> = {
  setLimit(limit: number): void;
  setSort(sortBy: string, sortOrder: ListSortOrder): void;
  /** Live search, as the user types. */
  setSearch(value: string): void;
  /** Submitted search, on Enter or a button. */
  submitSearch(value: string): void;
  setFilter(key: TFilterKey, value: string): void;
  setFilters(values: ListFilterValues<TFilterKey>): void;
  /** A multi-choice filter's values; an empty list means "all". */
  setFilterValues(key: TFilterKey, values: readonly string[]): void;
  /** Clears the search and returns every filter to its default, keeping sort and page size. */
  clearFilters(): void;
  reset(): void;
};

export type PagedListActions<TFilterKey extends string = string> =
  ListCommonActions<TFilterKey> & {
    setPage(page: number): void;
  };

export type CursorListActions<TFilterKey extends string = string> =
  ListCommonActions<TFilterKey> & {
    goToFirst(): void;
    goToLast(total?: number): void;
    goToNext(cursor: string | null, total?: number): void;
    goToPrevious(cursor: string | null, total?: number): void;
  };

/** How filter choices map to stored values, when the app's state source decides it. */
export type ListFilterSettings<TFilterKey extends string = string> = {
  noFilterValue: string;
  filterDefaults: ListFilterValues<TFilterKey>;
};

/**
 * List state the app owns — in the URL through its router, or anywhere else. Shaped
 * so a paged or cursor list-params result from a URL-state hook passes in as it is.
 */
export type PagedListSource<TFilterKey extends string = string> = {
  params: PagedListParams<TFilterKey>;
  actions: PagedListActions<TFilterKey>;
  isPending?: boolean;
  isDirty?: boolean;
  filterSettings?: ListFilterSettings<TFilterKey>;
};

export type CursorListSource<TFilterKey extends string = string> = {
  params: CursorListParams<TFilterKey>;
  actions: CursorListActions<TFilterKey>;
  isPending?: boolean;
  isDirty?: boolean;
  filterSettings?: ListFilterSettings<TFilterKey>;
};

export type ListSource<TFilterKey extends string = string> =
  PagedListSource<TFilterKey> | CursorListSource<TFilterKey>;

export type ListControlsOption = {
  value: string;
  label: string;
  /** How many rows have this value, where the API reports it. */
  count?: number;
};

export type ListControlsFilterConfig<TFilterKey extends string = string> = {
  key: TFilterKey;
  label: string;
  options: readonly ListControlsOption[];
  /** Several values at once, stored joined with `,`. */
  multiple?: boolean;
  /** Single-choice only: the "everything" choice's label, such as "All statuses". */
  allLabel?: string;
  /** Single-choice only: the value the list opens on; it is not "filtered" and makes no chip. */
  defaultValue?: string;
};

export type ListControlsSearchConfig = {
  /** The search box's accessible name. */
  label: string;
  placeholder?: string;
  maxLength?: number;
  mode?: ListSearchMode;
  debounceMs?: number;
};

/** Cursor lists: the cursors from the API's latest response, passed to the source's actions. */
export type ListControlsCursors = {
  next: string | null;
  previous: string | null;
};

/** What the fetched page reported — from the app, or from the table that renders it. */
export type ListControlsData = {
  /** Rows on the current page. */
  pageRowCount?: number;
  /** Rows matched across every page; leave out when the API doesn't count. */
  totalRows?: number;
  /** Whether a further page exists, for an API that reports no total. */
  hasNext?: boolean;
  /** True while there are no rows yet for these params. */
  isLoading?: boolean;
};

export type UseListControlsConfig<TFilterKey extends string = string> =
  ListControlsData & {
    /** Local state only; with a `source`, its actions decide. */
    paging?: ListPagingKind;
    search?: ListControlsSearchConfig;
    filters?: readonly ListControlsFilterConfig<TFilterKey>[];
    /** Override only where a real filter value is the word "all". */
    noFilterValue?: string;
    sortOptions?: readonly ListControlsOption[];
    defaultSortBy?: string;
    defaultSortOrder?: ListSortOrder;
    pageSize?: number;
    pageSizeOptions?: readonly number[];
    cursors?: ListControlsCursors;
  };

export type ListControlsSearch = {
  /** The search the list runs on. */
  value: string;
  /** What's typed, which runs ahead of `value` while a live search waits. */
  draft: string;
  onValueChange: (value: string) => void;
  /** Runs the search now. */
  submit: () => void;
  clear: () => void;
  mode: ListSearchMode;
  label: string;
  placeholder: string | undefined;
  maxLength: number | undefined;
};

export type ListControlsSingleFilter<TFilterKey extends string = string> = {
  key: TFilterKey;
  label: string;
  multiple: false;
  /** The "everything" choice first, then the configured options. */
  options: ListControlsOption[];
  value: string;
  onValueChange: (value: string) => void;
};

export type ListControlsMultiFilter<TFilterKey extends string = string> = {
  key: TFilterKey;
  label: string;
  multiple: true;
  options: ListControlsOption[];
  /** Empty means "all". */
  values: string[];
  onValueChange: (values: string[]) => void;
  toggle: (value: string) => void;
};

export type ListControlsFilter<TFilterKey extends string = string> =
  ListControlsSingleFilter<TFilterKey> | ListControlsMultiFilter<TFilterKey>;

/** One applied filter value, for a removable chip. */
export type ListControlsActiveFilter<TFilterKey extends string = string> = {
  key: TFilterKey;
  label: string;
  value: string;
  valueLabel: string;
  remove: () => void;
};

export type ListControlsColumnSort = {
  /** Null when the list is sorted by another column. */
  sortOrder: ListSortOrder | null;
  /** Undefined on unsorted columns, so only the sorted header carries `aria-sort`. */
  ariaSort: ListAriaSort | undefined;
  /** Unsorted, then ascending, then descending, then back to the list's default sort. */
  toggle: () => void;
};

export type ListControlsSort = {
  options: readonly ListControlsOption[];
  sortBy: string;
  sortOrder: ListSortOrder;
  onValueChange: (sortBy: string, sortOrder: ListSortOrder) => void;
  getColumnSort: (columnId: string) => ListControlsColumnSort;
};

export type ListControlsPageSize = {
  pageSize: number;
  pageSizeOptions: readonly number[];
  onPageSizeChange: (pageSize: number) => void;
};

export type ListControlsPagedPagination = ListControlsPageSize & {
  kind: "paged";
  page: number;
  pageCount: number;
  /** False when the API reported no total, so `pageCount` is only "here, plus one if there's more". */
  isTotalKnown: boolean;
  onPageChange: (page: number) => void;
};

export type ListControlsCursorPagination = ListControlsPageSize & {
  kind: "cursor";
  page: number;
  /** Null until a total is known. */
  pageCount: number | null;
  hasPrevious: boolean;
  hasNext: boolean;
  goToFirst: () => void;
  goToPrevious: () => void;
  goToNext: () => void;
  goToLast: () => void;
};

export type ListControlsPagination =
  ListControlsPagedPagination | ListControlsCursorPagination;

export type ListControlsPaginationFor<TKind extends ListPagingKind> =
  TKind extends "cursor"
    ? ListControlsCursorPagination
    : ListControlsPagedPagination;

export type ListParamsFor<
  TFilterKey extends string,
  TKind extends ListPagingKind,
> = TKind extends "cursor"
  ? CursorListParams<TFilterKey>
  : PagedListParams<TFilterKey>;

/** The rows on screen, for a "11–20 of 41" line. */
export type ListControlsRange = {
  page: number;
  from: number;
  to: number;
  /** Null when the API reported no total. */
  totalRows: number | null;
};

export type UseListControlsResult<
  TFilterKey extends string = string,
  TKind extends ListPagingKind = ListPagingKind,
> = {
  /** Undefined unless `search` is configured. */
  search: ListControlsSearch | undefined;
  filters: ListControlsFilter<TFilterKey>[];
  activeFilters: ListControlsActiveFilter<TFilterKey>[];
  sort: ListControlsSort;
  pagination: ListControlsPaginationFor<TKind>;
  /** Null when nothing is on screen. */
  range: ListControlsRange | null;
  status: ListControlsStatus;
  /** True when a search or a filter other than its default narrows the list. */
  isFiltered: boolean;
  /** True when anything but the page differs from the list's defaults. */
  isDirty: boolean;
  /** True while the app's source applies a change (a router transition). */
  isPending: boolean;
  clearFilters: () => void;
  reset: () => void;
  /** What the app fetches with. */
  params: ListParamsFor<TFilterKey, TKind>;
  /**
   * The same controls with `status`, `range` and the page count worked out from
   * this data — for a table handed the rows after the hook ran.
   */
  resolve: (data: ListControlsData) => UseListControlsResult<TFilterKey, TKind>;
};

const DEFAULT_DEBOUNCE_MS = 300;
const DEFAULT_ALL_LABEL = "All";
const DEFAULT_NO_FILTER_VALUE = "all";
const DEFAULT_PAGE_SIZE = 10;
const FILTER_VALUE_SEPARATOR = ",";
const ARIA_SORT: Record<ListSortOrder, ListAriaSort> = {
  asc: "ascending",
  desc: "descending",
};

/** The values chosen in a multi-choice filter; empty when it isn't set. */
export function getFilterValues<TFilterKey extends string>(
  filters: ListFilterValues<TFilterKey>,
  key: TFilterKey,
): string[] {
  const raw = filters[key];
  if (!raw) return [];
  return raw
    .split(FILTER_VALUE_SEPARATOR)
    .map((value) => value.trim())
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
  sortOrder: ListSortOrder;
  limit: number;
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
    limit: config.pageSize ?? DEFAULT_PAGE_SIZE,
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
    setLimit: (limit) => updateList({ limit }),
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
        [...new Set(values.filter(Boolean))].join(FILTER_VALUE_SEPARATOR),
      ),
    clearFilters: () =>
      updateList({ search: "", filters: initialState.filters }),
    reset: () => setState(initialState),
  };

  const { search, filters, sortBy, sortOrder, limit, page } = state;
  if (config.paging !== "cursor") {
    return {
      params: { page, limit, sortBy, sortOrder, search, filters },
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
      limit,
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
              : Math.max(1, Math.ceil(total / current.limit)),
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
  "pagination" | "range" | "status" | "resolve"
> & {
  list: ListSource<TFilterKey>;
  cursors: ListControlsCursors | undefined;
  limit: number;
  pageSizeControls: ListControlsPageSize;
};

/* Module-level, not a closure in the hook: `resolve` calls it again, and the React
   Compiler can't type a closure that refers to itself. */
function buildListResult<TFilterKey extends string>(
  base: ListResultBase<TFilterKey>,
  data: ListControlsData,
): UseListControlsResult<TFilterKey> {
  const { list, cursors, limit, pageSizeControls, ...shared } = base;
  const { pageRowCount, hasNext: reportedHasNext, isLoading } = data;
  const totalRows =
    data.totalRows ?? (isCursorSource(list) ? list.params.total : undefined);
  const isTotalKnown = totalRows !== undefined;

  let pagination: ListControlsPagination;
  let page: number;
  if (isCursorSource(list)) {
    const cursorActions = list.actions;
    const pageCount = isTotalKnown
      ? Math.max(1, Math.ceil(totalRows / limit))
      : null;
    const isLast = list.params.direction === "last";
    page =
      isLast && pageCount !== null
        ? pageCount
        : clampNumber(list.params.page, { min: 1, max: pageCount });
    const hasNext =
      !isLast &&
      (reportedHasNext ??
        (cursors
          ? cursors.next !== null
          : pageCount !== null && page < pageCount));
    const hasPrevious =
      (page > 1 || isLast) && (!cursors || cursors.previous !== null);
    pagination = {
      ...pageSizeControls,
      kind: "cursor",
      page,
      pageCount,
      hasPrevious,
      hasNext,
      goToFirst: () => cursorActions.goToFirst(),
      goToPrevious: () => {
        if (hasPrevious)
          cursorActions.goToPrevious(cursors?.previous ?? "", totalRows);
      },
      goToNext: () => {
        if (hasNext) cursorActions.goToNext(cursors?.next ?? "", totalRows);
      },
      goToLast: () => cursorActions.goToLast(totalRows),
    };
  } else {
    const pagedActions = list.actions;
    const pageCount = isTotalKnown
      ? Math.max(1, Math.ceil(totalRows / limit))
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
    ? Math.max(0, Math.min(page * limit, totalRows) - (page - 1) * limit)
    : (pageRowCount ?? 0);
  const from = (page - 1) * limit + 1;
  const range: ListControlsRange | null =
    visibleCount > 0
      ? {
          page,
          from,
          to: from + visibleCount - 1,
          totalRows: totalRows ?? null,
        }
      : null;

  const knownCount = totalRows ?? pageRowCount;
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
    resolve: (nextData) => buildListResult(base, { ...data, ...nextData }),
  };
}

/**
 * Everything a list's controls need — search, filters, chips, sort, paging, the
 * "11–20 of 41" range and a status for the empty states — from one state. Without
 * `source` it keeps that state itself; with one, the app owns it.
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
      filter.options.find((option) => option.value === value)?.label ?? value;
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

  const sort: ListControlsSort = {
    options: sortOptions,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    onValueChange: (sortBy, sortOrder) => actions.setSort(sortBy, sortOrder),
    getColumnSort: (columnId) => {
      const sortOrder = params.sortBy === columnId ? params.sortOrder : null;
      return {
        sortOrder,
        ariaSort: sortOrder ? ARIA_SORT[sortOrder] : undefined,
        toggle: () => {
          if (sortOrder !== "desc") {
            actions.setSort(columnId, sortOrder === "asc" ? "desc" : "asc");
          } else if (columnId === defaultSortBy) {
            // On the fallback column, cleared and current are one state, so cycle instead.
            actions.setSort(columnId, "asc");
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
    (params.limit !== (config.pageSize ?? DEFAULT_PAGE_SIZE) ||
      params.sortBy !== defaultSortBy ||
      params.sortOrder !== defaultSortOrder ||
      params.search !== "" ||
      !areFiltersEqual(params.filters, filterDefaults));

  const pageSizeControls: ListControlsPageSize = {
    pageSize: params.limit,
    pageSizeOptions,
    onPageSizeChange: (pageSize) => actions.setLimit(pageSize),
  };
  const limit = Math.max(1, params.limit);

  const clearDraft = () => {
    setDraft("");
    setSentSearch("");
  };

  return buildListResult(
    {
      list,
      cursors,
      limit,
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
      totalRows: config.totalRows,
      hasNext: config.hasNext,
      isLoading: config.isLoading,
    },
  );
}
