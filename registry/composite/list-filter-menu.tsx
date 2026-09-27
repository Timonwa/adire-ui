"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/base/button";
import { IconButton } from "@/components/ui/base/icon-button";
import { Dropdown } from "@/components/ui/composite/dropdown";
import { Popover } from "@/components/ui/composite/popover";
import { SegmentedControl } from "@/components/ui/composite/segmented-control";
import { Tooltip } from "@/components/ui/composite/tooltip";

/* Lucide `sliders-horizontal` — the control that narrows a list. */
const FILTER_ICON = (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<line x1="21" x2="14" y1="4" y2="4" />
		<line x1="10" x2="3" y1="4" y2="4" />
		<line x1="21" x2="12" y1="12" y2="12" />
		<line x1="8" x2="3" y1="12" y2="12" />
		<line x1="21" x2="16" y1="20" y2="20" />
		<line x1="12" x2="3" y1="20" y2="20" />
		<line x1="14" x2="14" y1="2" y2="6" />
		<line x1="8" x2="8" y1="10" y2="14" />
		<line x1="16" x2="16" y1="18" y2="22" />
	</svg>
);

export type ListFilterSortOrder = "asc" | "desc";

export interface ListFilterOption {
	value: string;
	label: string;
}

export interface ListFilterGroup {
	/** Stable key, so a caller can tell which one changed. */
	key: string;
	label: string;
	/** Every value the list can be narrowed to, the "all" sentinel included. */
	options: readonly ListFilterOption[];
	value: string;
	onChange: (value: string) => void;
}

export interface ListFilterMenuProps {
	/** Every filter the list offers. A list with one passes one. */
	filters: readonly ListFilterGroup[];
	sortOptions: readonly ListFilterOption[];
	sortBy: string;
	sortOrder: ListFilterSortOrder;
	onSortChange: (sortBy: string, sortOrder: ListFilterSortOrder) => void;
	/** Whether anything is narrowed or re-sorted, so clearing is worth offering. */
	isDirty: boolean;
	onReset: () => void;
	busy?: boolean;
	label?: string;
	appliedLabel?: string;
	sortByLabel?: string;
	orderLabel?: string;
	ascendingLabel?: string;
	descendingLabel?: string;
	resetLabel?: string;
}

/**
 * A list's filters and sort in one panel behind a single button. It carries all
 * of them at every width: a wide toolbar repeats some for one-click reach, and
 * a control that vanishes from the panel at a breakpoint is one a reader has to
 * learn two places for.
 */
export function ListFilterMenu({
	filters,
	sortOptions,
	sortBy,
	sortOrder,
	onSortChange,
	isDirty,
	onReset,
	busy = false,
	label = "Filter and sort",
	appliedLabel = "filters applied",
	sortByLabel = "Sort by",
	orderLabel = "Order",
	ascendingLabel = "Ascending",
	descendingLabel = "Descending",
	resetLabel = "Clear filters",
}: ListFilterMenuProps) {
	const controlName = useId();
	const [isOpen, setIsOpen] = useState(false);
	/* The applied filters are out of sight in the panel, so the name says so. */
	const triggerName = isDirty ? `${label}, ${appliedLabel}` : label;

	return (
		<Popover
			open={isOpen}
			onOpenChange={setIsOpen}
			label={label}
			showLabel
			align="end"
			size="md"
			trigger={
				/* asLabel: the tip is the button's name, so it is not read out twice. */
				<Tooltip content={triggerName} asLabel>
					<IconButton
						label={triggerName}
						variant="outline"
						tone="neutral"
						size="sm"
						className="relative"
					>
						{FILTER_ICON}
						{isDirty && (
							<span
								aria-hidden="true"
								className="absolute end-1 top-1 size-1.5 rounded-full bg-accent"
							/>
						)}
					</IconButton>
				</Tooltip>
			}
		>
			{isOpen && (
				<div className="flex flex-col gap-4">
					{filters.map((filter) => (
						<Dropdown
							key={filter.key}
							label={filter.label}
							size="sm"
							matchTriggerWidth
							items={[...filter.options]}
							value={filter.value}
							disabled={busy}
							onChange={filter.onChange}
						/>
					))}
					<Dropdown
						label={sortByLabel}
						size="sm"
						matchTriggerWidth
						items={[...sortOptions]}
						value={sortBy}
						disabled={busy}
						onChange={(value) => onSortChange(value, sortOrder)}
					/>
					<SegmentedControl
						label={orderLabel}
						name={`${controlName}-order`}
						size="sm"
						fullWidth
						options={[
							{ value: "asc", label: ascendingLabel },
							{ value: "desc", label: descendingLabel },
						]}
						value={sortOrder}
						disabled={busy}
						onChange={(value) =>
							onSortChange(sortBy, value as ListFilterSortOrder)
						}
					/>
					{isDirty && (
						<Button
							size="sm"
							variant="ghost"
							tone="neutral"
							disabled={busy}
							onClick={onReset}
							className="self-start"
						>
							{resetLabel}
						</Button>
					)}
				</div>
			)}
		</Popover>
	);
}
