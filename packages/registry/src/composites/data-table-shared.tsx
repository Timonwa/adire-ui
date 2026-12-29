"use client";

import type { ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { Tag } from "@/ui/base/tag";
import { EmptyState } from "@/ui/composites/empty-state";
import type { UseListControlsResult } from "@/ui/composites/list-controls";
import { ListFilterMenu } from "@/ui/composites/list-filter-menu";
import { SearchInput } from "@/ui/composites/search-input";
import { cn } from "@/lib/utils/cn";
import { formatCount } from "@/lib/utils/number";

/** A value of `headingLevel`: the level of the toolbar's title, to fit your page's outline. */
export type DataTableHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface DataTableListLabels {
  clearAll: string;
  noMatchesTitle: string;
  noMatchesDescription: string;
  clearSearchAndFilters: string;
  /** Announced after the list changes. Given the number, so a replacement can pluralize. */
  results: (count: number) => string;
}

export const DEFAULT_LIST_LABELS: DataTableListLabels = {
  clearAll: "Clear all",
  noMatchesTitle: "Nothing matches",
  noMatchesDescription: "Try another search or filter, or clear them.",
  clearSearchAndFilters: "Clear search and filters",
  /* English's plural rule, as @timonwa/app-utilities' formatCountWithNoun falls back to. */
  results: (count) =>
    `${formatCount(count)} ${count === 1 ? "result" : "results"}`,
};

/** The list result the parts read, with the page's data already handed over. */
export type DataTableListControls = UseListControlsResult<string>;

export interface DataTableToolbarProps {
  list: DataTableListControls;
  title?: string;
  /**
   * The heading level of `title`, to fit your page's outline.
   * @default 2
   */
  headingLevel?: DataTableHeadingLevel;
  /** The controls, in order. Leave it out for search and the filter menu. */
  children?: ReactNode;
  className?: string;
}

/**
 * The row above a list: its title, then its controls. By default that's a search form and
 * one menu for filters and sort; pass parts as children to choose your own. It stays while
 * the list is loading or empty, so a search box never vanishes mid-typing.
 */
export function DataTableToolbar({
  list,
  title,
  headingLevel = 2,
  children,
  className,
}: DataTableToolbarProps) {
  const controls = children ?? (
    <>
      <DataTableSearch list={list} />
      <DataTableFilterMenu list={list} />
    </>
  );
  const hasDefaults =
    children !== undefined ||
    Boolean(list.search) ||
    list.filters.length > 0 ||
    list.sort.options.length > 0;
  if (!title && !hasDefaults) return null;
  const Title = `h${headingLevel}` as const;

  return (
    <div
      /* The toolbar above the table, with `list`. */
      data-slot="data-table-toolbar"
      className={cn("@container flex flex-wrap items-center gap-2", className)}
    >
      {title && (
        <Title className="me-auto font-semibold text-heading text-lg">
          {title}
        </Title>
      )}
      {controls}
    </div>
  );
}

export interface DataTablePartProps {
  list: DataTableListControls;
  className?: string;
}

/** The list's search box, as a search landmark; Enter submits. Nothing when the list has no search. */
export function DataTableSearch({ list, className }: DataTablePartProps) {
  const { search } = list;
  if (!search) return null;
  return (
    <form
      /* The search form in the toolbar. */
      data-slot="data-table-search"
      role="search"
      className={cn("w-full @lg:w-80", className)}
      onSubmit={(event) => {
        event.preventDefault();
        search.submit();
      }}
    >
      <SearchInput
        aria-label={search.label}
        placeholder={search.placeholder}
        maxLength={search.maxLength}
        size="sm"
        value={search.draft}
        onChange={(event) => search.onValueChange(event.target.value)}
        onClear={search.clear}
      />
    </form>
  );
}

/** Every filter and the sort in one panel behind an icon button. Nothing when the list has neither. */
export function DataTableFilterMenu({ list }: DataTablePartProps) {
  const { filters, sort } = list;
  if (filters.length === 0 && sort.options.length === 0) return null;
  return (
    <ListFilterMenu
      filters={filters}
      sort={sort.options.length > 0 ? toMenuSort(sort) : undefined}
      dirty={list.isDirty}
      onClear={list.reset}
      busy={list.isPending}
    />
  );
}

export interface DataTableFilterProps extends DataTablePartProps {
  /** The key of the filter to show, as configured in `useListControls`. */
  filter: string;
}

/** One filter behind a button carrying its name, for a toolbar that shows each filter on its own. */
export function DataTableFilter({ list, filter: key }: DataTableFilterProps) {
  const filter = list.filters.find((entry) => entry.key === key);
  if (!filter) return null;
  const applied = list.activeFilters.filter((entry) => entry.key === key);
  return (
    <ListFilterMenu
      triggerVariant="text"
      label={filter.label}
      filters={[filter]}
      dirty={applied.length > 0}
      /* A single-choice filter has one chip, whose removal restores its default. */
      onClear={() =>
        filter.multiple ? filter.onValueChange([]) : applied[0]?.remove()
      }
      busy={list.isPending}
    />
  );
}

/** The sort alone, behind a "Sort" button. Nothing when the list has one fixed order. */
export function DataTableSortMenu({
  list,
  label = "Sort",
}: DataTablePartProps & { label?: string }) {
  if (list.sort.options.length === 0) return null;
  return (
    <ListFilterMenu
      triggerVariant="text"
      label={label}
      filters={[]}
      sort={toMenuSort(list.sort)}
      busy={list.isPending}
    />
  );
}

const toMenuSort = (sort: DataTableListControls["sort"]) => ({
  options: sort.options,
  sortBy: sort.sortBy,
  sortOrder: sort.sortOrder,
  onValueChange: sort.onValueChange,
});

export interface DataTableChipsProps {
  list: DataTableListControls;
  labels?: Partial<DataTableListLabels>;
  className?: string;
}

/** One removable tag per applied filter value, and a way to clear them all. Nothing when none apply. */
export function DataTableChips({
  list,
  labels,
  className,
}: DataTableChipsProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  if (list.activeFilters.length === 0) return null;

  return (
    <div
      /* The row of applied-filter chips. */
      data-slot="data-table-chips"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul role="list" className="m-0 flex list-none flex-wrap gap-2 p-0">
        {list.activeFilters.map((chip) => {
          const name = `${chip.label}: ${chip.valueLabel}`;
          return (
            <li key={`${chip.key}-${chip.value}`}>
              <Tag size="sm" textValue={name} onRemove={chip.remove}>
                {name}
              </Tag>
            </li>
          );
        })}
      </ul>
      <Button
        size="sm"
        variant="ghost"
        tone="neutral"
        onClick={list.clearFilters}
      >
        {text.clearAll}
      </Button>
    </div>
  );
}

export interface DataTableNoMatchesProps {
  onClear: () => void;
  labels?: Partial<DataTableListLabels>;
}

/** The body when a search or filter matches nothing — with the way out beside it. */
export function DataTableNoMatches({
  onClear,
  labels,
}: DataTableNoMatchesProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  return (
    <EmptyState
      /* The state shown when a search or filter matches nothing. */
      data-slot="data-table-no-matches"
      title={text.noMatchesTitle}
      description={text.noMatchesDescription}
      actions={
        <Button size="sm" variant="outline" tone="neutral" onClick={onClear}>
          {text.clearSearchAndFilters}
        </Button>
      }
    />
  );
}

export interface DataTableAnnouncerProps {
  list: DataTableListControls;
  labels?: Partial<DataTableListLabels>;
}

/**
 * A polite status line, out of sight, that says how many results there are after a
 * search, filter or page change (WCAG 4.1.3), so the reader hears the outcome
 * without leaving the search box.
 */
export function DataTableAnnouncer({ list, labels }: DataTableAnnouncerProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  const { range, status } = list;
  const count =
    status === "results" && range
      ? (range.totalCount ?? range.to - range.from + 1)
      : status === "no-matches"
        ? 0
        : undefined;
  return (
    <p role="status" className="sr-only">
      {count === undefined
        ? ""
        : count === 0
          ? text.noMatchesTitle
          : text.results(count)}
    </p>
  );
}
