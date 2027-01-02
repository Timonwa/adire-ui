"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import { Button } from "@/ui/base/button";
import { Tag } from "@/ui/base/tag";
import { EmptyState, type EmptyStateProps } from "@/ui/composites/empty-state";
import type { UseListControlsResult } from "@/ui/composites/list-controls";
import { ListFilterMenu } from "@/ui/composites/list-filter-menu";
import { SearchInput } from "@/ui/composites/search-input";
import { cn } from "@/lib/utils/cn";
import { composeEventHandlers } from "@/lib/utils/dom";
import { DEFAULT_LOCALE, formatCountWithNoun } from "@/lib/utils/number";
import { TITLE_TEXT } from "@/lib/utils/scales";

/** A value of `headingLevel`: the level of the toolbar's title, to fit your page's outline. */
export type DataTableHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** The list parts' words: the chips' clear button, the "Nothing matches" state, and the result count. */
export interface DataTableListLabels {
  /** The button after the chips that removes every applied filter and the search. */
  clearAll: string;
  /** The title of the state shown when a search or filter matches nothing. */
  noMatchesTitle: string;
  /** The line under that title. */
  noMatchesDescription: string;
  /** The button in that state that clears the search and every filter. */
  clearSearchAndFilters: string;
  /** Announced after the list changes. Given the number, so a replacement can pluralize. */
  results: (count: number) => string;
}

/** The list parts' English words with the result count written in `locale`, which `labels` replaces one by one. */
export function getListLabels(
  locale: string = DEFAULT_LOCALE,
): DataTableListLabels {
  return {
    clearAll: "Clear all",
    noMatchesTitle: "Nothing matches",
    noMatchesDescription: "Try another search or filter, or clear them.",
    clearSearchAndFilters: "Clear search and filters",
    /* The plural rule comes from Intl, so a replacement in another language keeps the same call. */
    results: (count) =>
      formatCountWithNoun(count, { one: "result", other: "results" }, locale),
  };
}

/** The list parts' English words, which `labels` replaces one by one. */
export const DEFAULT_LIST_LABELS: DataTableListLabels = getListLabels();

/** What the toolbar parts take as `list`: the result of `useListControls`, paged or by cursor. */
export type DataTableListControls = UseListControlsResult<string>;

/** DataTableToolbar's props. Every other `<div>` prop passes through to the toolbar's row. */
export interface DataTableToolbarProps extends Omit<
  ComponentProps<"div">,
  "title"
> {
  /** The list's state from `useListControls`. */
  list: DataTableListControls;
  /** A visible title at the toolbar's start, as a heading at `headingLevel`. */
  title?: string;
  /**
   * The heading level of `title`, to fit your page's outline.
   * @default 2
   */
  headingLevel?: DataTableHeadingLevel;
  /** The controls, in order. Leave it out for search and the filter menu. */
  children?: ReactNode;
  /** Classes for the toolbar's row, merged with its own. */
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
  ...props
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
    list.sort !== undefined;
  if (!title && !hasDefaults) return null;
  const Title = `h${headingLevel}` as const;

  return (
    <div
      /* The toolbar above the table, with `list`. */
      data-slot="data-table-toolbar"
      {...props}
      className={cn("@container flex flex-wrap items-center gap-2", className)}
    >
      {title && (
        <Title className={`${TITLE_TEXT} me-auto text-lg`}>{title}</Title>
      )}
      {controls}
    </div>
  );
}

/** DataTableSearch's props. Every other `<form>` prop passes through to the search form. */
export interface DataTableSearchProps extends Omit<
  ComponentProps<"form">,
  "children"
> {
  /** The list's state from `useListControls`. */
  list: DataTableListControls;
  /** Classes for the search form, merged with its own. */
  className?: string;
}

/** The list's search box, in a search landmark. Enter searches at once. It renders nothing when the list has no `search`. */
export function DataTableSearch({
  list,
  className,
  onSubmit,
  ...props
}: DataTableSearchProps) {
  const { search } = list;
  if (!search) return null;
  return (
    <form
      /* The search form in the toolbar. */
      data-slot="data-table-search"
      role="search"
      {...props}
      className={cn("w-full @lg:w-80", className)}
      onSubmit={composeEventHandlers(onSubmit, (event) => {
        event.preventDefault();
        search.submit();
      })}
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

/** The props the toolbar's filter and sort buttons share. */
export interface DataTablePartProps {
  /** The list's state from `useListControls`. */
  list: DataTableListControls;
  /** Classes for the panel the button opens, merged with its own. */
  className?: string;
  /** A ref to the button that opens the panel. */
  ref?: Ref<HTMLButtonElement>;
}

/** Every filter and the sort in one panel behind an icon button. It renders nothing when the list has neither. */
export function DataTableFilterMenu({
  list,
  className,
  ref,
}: DataTablePartProps) {
  const { filters, sort } = list;
  if (filters.length === 0 && !sort) return null;
  return (
    <ListFilterMenu
      ref={ref}
      className={className}
      filters={filters}
      sort={sort}
      dirty={list.isDirty}
      onClear={list.reset}
      busy={list.isPending}
    />
  );
}

/** DataTableFilter's props: the shared part props and the filter to show. */
export interface DataTableFilterProps extends DataTablePartProps {
  /** The key of the filter to show, as configured in `useListControls`. */
  filter: string;
}

/** One filter behind a button with its name, for a toolbar that shows each filter on its own. It renders nothing when the list has no filter with that key. */
export function DataTableFilter({
  list,
  filter: key,
  className,
  ref,
}: DataTableFilterProps) {
  const filter = list.filters.find((entry) => entry.key === key);
  if (!filter) return null;
  const applied = list.activeFilters.filter((entry) => entry.key === key);
  return (
    <ListFilterMenu
      ref={ref}
      className={className}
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

/** DataTableSortMenu's props: the shared part props and the button's text. */
export interface DataTableSortMenuProps extends DataTablePartProps {
  /**
   * The button's text and the panel's name.
   * @default "Sort"
   */
  label?: string;
}

/** The sort alone, behind a "Sort" button. It renders nothing when the list has no `sortOptions`. */
export function DataTableSortMenu({
  list,
  label = "Sort",
  className,
  ref,
}: DataTableSortMenuProps) {
  if (!list.sort) return null;
  return (
    <ListFilterMenu
      ref={ref}
      className={className}
      triggerVariant="text"
      label={label}
      filters={[]}
      sort={list.sort}
      busy={list.isPending}
    />
  );
}

/** DataTableChips's props. Every other `<div>` prop passes through to the row of chips. */
export interface DataTableChipsProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** The list's state from `useListControls`. */
  list: DataTableListControls;
  /** The chips' words, to replace any of the English defaults. */
  labels?: Partial<DataTableListLabels>;
  /** Classes for the row of chips, merged with its own. */
  className?: string;
}

/** One removable tag for each applied filter value, and a button that clears them all with the search. It renders nothing when no filter applies. */
export function DataTableChips({
  list,
  labels,
  className,
  ...props
}: DataTableChipsProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  if (list.activeFilters.length === 0) return null;

  return (
    <div
      /* The row of applied-filter chips. */
      data-slot="data-table-chips"
      {...props}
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

/** DataTableNoMatches's props. Every other EmptyState prop, such as `size` or `icon`, passes through to the panel. */
export interface DataTableNoMatchesProps extends Omit<
  EmptyStateProps,
  "title" | "description" | "actions"
> {
  /** Called when the reader presses the button that clears the search and filters. */
  onClear: () => void;
  /** The state's words, to replace any of the English defaults. */
  labels?: Partial<DataTableListLabels>;
}

/** The state shown when a search or filter matches nothing, with a button that clears both. */
export function DataTableNoMatches({
  onClear,
  labels,
  ...props
}: DataTableNoMatchesProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  return (
    <EmptyState
      /* The state shown when a search or filter matches nothing. */
      data-slot="data-table-no-matches"
      {...props}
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

/** DataTableAnnouncer's props. Every other `<p>` prop passes through to the status line. */
export interface DataTableAnnouncerProps extends Omit<
  ComponentProps<"p">,
  "children"
> {
  /** The list's state from `useListControls`. */
  list: DataTableListControls;
  /** The announcement's words, such as `results`, to replace the English default. */
  labels?: Partial<DataTableListLabels>;
}

/**
 * A polite status line, out of sight, that says how many results there are after a
 * search, filter, or page change (WCAG 4.1.3), so the reader hears the outcome
 * without leaving the search box.
 */
export function DataTableAnnouncer({
  list,
  labels,
  className,
  ...props
}: DataTableAnnouncerProps) {
  const text = { ...DEFAULT_LIST_LABELS, ...labels };
  const { range, status } = list;
  const count =
    status === "results" && range
      ? (range.totalCount ?? range.to - range.from + 1)
      : status === "no-matches"
        ? 0
        : undefined;
  return (
    <p role="status" {...props} className={cn("sr-only", className)}>
      {count === undefined
        ? ""
        : count === 0
          ? text.noMatchesTitle
          : text.results(count)}
    </p>
  );
}
