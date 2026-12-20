"use client";

import { Button } from "@/ui/base/button";
import { Tag } from "@/ui/base/tag";
import { EmptyState } from "@/ui/components/empty-state";
import type { UseListControlsResult } from "@/ui/components/list-controls-shared";
import { ListFilterMenu } from "@/ui/components/list-filter-menu";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/lib/utils/cn";
import { formatNumberWithLocale } from "@/lib/utils/number";

export type DataTableTitleLevel = "h2" | "h3" | "h4";

export interface DataTableListLabels {
	clearAll: string;
	noMatchesTitle: string;
	noMatchesDescription: string;
	clearSearchAndFilters: string;
	/** Announced after the list changes, so a screen reader hears the outcome. */
	results: (count: string) => string;
}

export const DEFAULT_LIST_LABELS: DataTableListLabels = {
	clearAll: "Clear all",
	noMatchesTitle: "Nothing matches",
	noMatchesDescription: "Try another search or filter, or clear them.",
	clearSearchAndFilters: "Clear search and filters",
	results: (count) => `${count} results`,
};

/** The list result the parts read, with the page's data already handed over. */
export type DataTableListControls = UseListControlsResult<string>;

export interface ListToolbarProps {
	list: DataTableListControls;
	title?: string;
	titleAs?: DataTableTitleLevel;
	className?: string;
}

/**
 * The row above a list: its title, a search form and one button for filters and sort.
 * It sits outside the scrolling table and outside the busy layer, and stays while the
 * list is loading or empty, so a search box never vanishes mid-typing.
 */
export function ListToolbar({
	list,
	title,
	titleAs: Title = "h2",
	className,
}: ListToolbarProps) {
	const { search, filters, sort } = list;
	const hasMenu = filters.length > 0 || sort.options.length > 0;
	if (!title && !search && !hasMenu) return null;

	return (
		<div
			className={cn("@container flex flex-wrap items-center gap-2", className)}
		>
			{title && (
				<Title className="me-auto font-semibold text-heading text-lg">
					{title}
				</Title>
			)}
			{search && (
				/* role="search" names it as the page's search landmark; Enter submits. */
				<form
					role="search"
					className="w-full @lg:w-80"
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
						onChange={(event) => search.onChange(event.target.value)}
						onClear={search.clear}
					/>
				</form>
			)}
			{hasMenu && (
				<ListFilterMenu
					filters={filters}
					sort={
						sort.options.length > 0
							? {
									options: sort.options,
									sortBy: sort.sortBy,
									sortOrder: sort.sortOrder,
									onChange: sort.onChange,
								}
							: undefined
					}
					isDirty={list.isDirty}
					onReset={list.reset}
					busy={list.isPending}
				/>
			)}
		</div>
	);
}

export interface ListChipsProps {
	list: DataTableListControls;
	labels?: Partial<DataTableListLabels>;
	className?: string;
}

/** One removable tag per applied filter value, and a way to clear them all. Nothing when none apply. */
export function ListChips({ list, labels, className }: ListChipsProps) {
	const text = { ...DEFAULT_LIST_LABELS, ...labels };
	if (list.activeFilters.length === 0) return null;

	return (
		<div className={cn("flex flex-wrap items-center gap-2", className)}>
			{/* role="list" survives list-none — Safari drops list semantics without it. */}
			<ul role="list" className="m-0 flex list-none flex-wrap gap-2 p-0">
				{list.activeFilters.map((chip) => {
					const name = `${chip.label}: ${chip.valueLabel}`;
					return (
						<li key={`${chip.key}-${chip.value}`}>
							<Tag size="sm" name={name} onRemove={chip.remove}>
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

export interface ListNoMatchesProps {
	onClear: () => void;
	labels?: Partial<DataTableListLabels>;
}

/** The body when a search or filter matches nothing — with the way out beside it. */
export function ListNoMatches({ onClear, labels }: ListNoMatchesProps) {
	const text = { ...DEFAULT_LIST_LABELS, ...labels };
	return (
		<EmptyState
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

export interface ListAnnouncerProps {
	list: DataTableListControls;
	labels?: Partial<DataTableListLabels>;
}

/**
 * A polite status line, out of sight, that says how many results there are after a
 * search, filter or page change (WCAG 4.1.3), so the reader hears the outcome
 * without leaving the search box.
 */
export function ListAnnouncer({ list, labels }: ListAnnouncerProps) {
	const text = { ...DEFAULT_LIST_LABELS, ...labels };
	const { range, status } = list;
	const count =
		status === "results" && range
			? (range.totalRows ?? range.to - range.from + 1)
			: status === "no-matches"
				? 0
				: undefined;
	return (
		<p role="status" className="sr-only">
			{count === undefined
				? ""
				: count === 0
					? text.noMatchesTitle
					: text.results(formatNumberWithLocale(count, { locale: "en-US" }))}
		</p>
	);
}
