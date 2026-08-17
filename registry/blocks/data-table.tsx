import type { ReactNode, TableHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { Checkbox } from "@/components/ui/base/checkbox";
import { Spinner } from "@/components/ui/base/spinner";

/** Cell padding and text size — this is the table's density. */
export type DataTableSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
/**
 * Which rules the body draws. The header keeps its rule at every setting — it is
 * structure, not decoration, and a header that blends into the first row is a
 * table nobody can read.
 */
export type DataTableBorders = "none" | "rows" | "all";
export type SortDirection = "asc" | "desc";

export interface DataTableSort {
	columnId: string;
	direction: SortDirection;
}

export interface DataColumn<Row> {
	/** Stable id — also the key reported to onSortChange. */
	id: string;
	header: ReactNode;
	/** Returns the cell's display value, already formatted. */
	cell: (row: Row) => ReactNode;
	/** Numbers read better at the reading end. */
	align?: "start" | "end";
	sortable?: boolean;
	/** CSS width for the column, e.g. "12rem" or "20%". */
	width?: string;
	/** Marks this cell as the row's header, which names the row to a screen reader. */
	rowHeader?: boolean;
	/**
	 * Lets this column's text wrap. Off everywhere by default: a table scrolls
	 * sideways rather than squashing a value onto four lines.
	 */
	wrap?: boolean;
}

const SIZES: Record<DataTableSize, { cell: string; text: string }> = {
	xs: { cell: "px-2 py-1", text: "text-xs" },
	sm: { cell: "px-2.5 py-1.5", text: "text-xs" },
	md: { cell: "px-3 py-2", text: "text-sm" },
	lg: { cell: "px-3.5 py-2.5", text: "text-sm" },
	xl: { cell: "px-4 py-3", text: "text-base" },
	"2xl": { cell: "px-5 py-3.5", text: "text-lg" },
	"3xl": { cell: "px-6 py-4", text: "text-xl" },
};

/* aria-sort belongs on the header cell and takes these exact values. */
const ARIA_SORT: Record<SortDirection, "ascending" | "descending"> = {
	asc: "ascending",
	desc: "descending",
};

interface DataTableBaseProps<Row> {
	columns: DataColumn<Row>[];
	rows: Row[];
	/** Stable identity per row — the React key, and the selection id. */
	rowKey: (row: Row) => string;
	/** Names the table. Required: a table with no name is a maze. */
	caption: string;
	/** Keeps the caption for assistive tech while hiding it visually. */
	hideCaption?: boolean;
	size?: DataTableSize;
	/** Tints alternate rows. Decoration only — never the sole carrier of meaning. */
	striped?: boolean;
	borders?: DataTableBorders;
	/** Current sort, if any. This component never sorts — it reports intent. */
	sort?: DataTableSort;
	onSortChange?: (sort: DataTableSort) => void;
	loading?: boolean;
	loadingLabel?: string;
	empty?: ReactNode;
	emptyLabel?: string;
	/** Pins the header row while the body scrolls. */
	stickyHeader?: boolean;
	/**
	 * Controls for one row, at the reading end. The table owns the column, its
	 * header and its alignment; what goes in the cell is yours. Name each control
	 * per row — "Edit #1042", not "Edit" — or a screen reader hears four
	 * identical buttons.
	 */
	rowActions?: (row: Row) => ReactNode;
	/** Names the actions column, which has no visible header. */
	rowActionsLabel?: string;
}

type DataTableSelection<Row> =
	| {
			selectedIds?: undefined;
			onSelectionChange?: never;
			rowLabel?: never;
			selectAllLabel?: never;
	  }
	| {
			selectedIds: string[];
			onSelectionChange: (ids: string[]) => void;
			/**
			 * Names one row's checkbox — "Select order #1042". Required with
			 * selection: a column of checkboxes called "checkbox" is unusable.
			 */
			rowLabel: (row: Row) => string;
			selectAllLabel?: string;
	  };

export type DataTableProps<Row> = DataTableBaseProps<Row> &
	DataTableSelection<Row> &
	Omit<TableHTMLAttributes<HTMLTableElement>, "children">;

/**
 * Tabular data in a real `<table>`: a caption that names it, column headers
 * scoped to their column, and `aria-sort` on whichever column is sorted.
 *
 * It never sorts and never selects — it reports intent through onSortChange and
 * onSelectionChange, so a server-paginated table sorts on the server instead of
 * silently reordering the current page. No client boundary of its own.
 *
 * The same rows shown as cards is data-grid.
 */
export function DataTable<Row>({
	columns,
	rows,
	rowKey,
	caption,
	hideCaption = false,
	size = "md",
	striped = false,
	borders = "rows",
	sort,
	onSortChange,
	loading = false,
	loadingLabel = "Loading…",
	empty,
	emptyLabel = "Nothing to show yet.",
	stickyHeader = false,
	rowActions,
	rowActionsLabel = "Actions",
	selectedIds,
	onSelectionChange,
	rowLabel,
	selectAllLabel = "Select all rows",
	className,
	...props
}: DataTableProps<Row>) {
	const sizes = SIZES[size];
	const selectable = selectedIds !== undefined;
	const selected = new Set(selectedIds ?? []);
	const allIds = rows.map(rowKey);
	const allSelected = rows.length > 0 && allIds.every((id) => selected.has(id));
	const someSelected = allIds.some((id) => selected.has(id));

	if (loading) {
		return (
			<p
				role="status"
				className="flex items-center justify-center gap-2 py-8 text-muted"
			>
				<Spinner />
				{loadingLabel}
			</p>
		);
	}

	if (rows.length === 0) {
		return (
			<>
				{empty ?? <p className="py-8 text-center text-muted">{emptyLabel}</p>}
			</>
		);
	}

	const toggleRow = (id: string) => {
		const next = new Set(selected);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		onSelectionChange?.([...next]);
	};

	return (
		<div
			/* A scrollable region needs a name and a tab stop, or a keyboard user
			   cannot reach the columns that overflow. */
			role="region"
			aria-label={caption}
			tabIndex={0}
			className="max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
		>
			{selectable && (
				<p role="status" className="sr-only">
					{`${selected.size} of ${rows.length} selected`}
				</p>
			)}

			<table
				className={cn(
					"w-full border-collapse",
					/* base.css gives a bare table its own th/td borders. This component
					   draws its own, so it clears those first — otherwise every row
					   header shows a second rule and borders="none" still shows lines. */
					"[&_td]:border-0 [&_th]:border-0",
					sizes.text,
					className,
				)}
				{...props}
			>
				<caption
					className={cn(
						hideCaption ? "sr-only" : cn("pb-2 text-start text-muted"),
					)}
				>
					{caption}
				</caption>

				<thead>
					<tr
						className={cn(
							"border-b border-border-strong",
							borders === "all" &&
								"[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
						)}
					>
						{selectable && (
							<th
								scope="col"
								className={cn(
									sizes.cell,
									"w-0",
									stickyHeader && "sticky top-0 bg-bg",
								)}
							>
								<Checkbox
									aria-label={selectAllLabel}
									checked={allSelected}
									indeterminate={!allSelected && someSelected}
									onChange={() =>
										onSelectionChange?.(allSelected ? [] : allIds)
									}
								/>
							</th>
						)}

						{columns.map((column) => {
							const isSorted = sort?.columnId === column.id;
							const next: SortDirection =
								isSorted && sort?.direction === "asc" ? "desc" : "asc";

							return (
								<th
									key={column.id}
									scope="col"
									/* Only the sorted column claims a direction; the rest say none. */
									aria-sort={
										column.sortable
											? isSorted
												? ARIA_SORT[sort.direction]
												: "none"
											: undefined
									}
									style={column.width ? { width: column.width } : undefined}
									className={cn(
										"font-semibold whitespace-nowrap text-text",
										sizes.cell,
										column.align === "end" ? "text-end" : "text-start",
										stickyHeader && "sticky top-0 bg-bg",
									)}
								>
									{column.sortable && onSortChange ? (
										<button
											type="button"
											onClick={() =>
												onSortChange({
													columnId: column.id,
													direction: next,
												})
											}
											className={cn(
												"inline-flex items-center gap-1 rounded-xs font-semibold",
												"hover:text-nav-item-hover",
												"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
											)}
										>
											{column.header}
											<svg
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												aria-hidden="true"
												className="size-[1.1em] shrink-0 text-subtle"
											>
												{isSorted ? (
													sort.direction === "asc" ? (
														<path d="m18 15-6-6-6 6" />
													) : (
														<path d="m6 9 6 6 6-6" />
													)
												) : (
													<>
														<path d="m7 15 5 5 5-5" />
														<path d="m7 9 5-5 5 5" />
													</>
												)}
											</svg>
										</button>
									) : (
										column.header
									)}
								</th>
							);
						})}

						{rowActions && (
							<th
								scope="col"
								className={cn(
									"w-0",
									sizes.cell,
									stickyHeader && "sticky top-0 bg-bg",
								)}
							>
								{/* The column has no visible header, but it still needs a name. */}
								<span className="sr-only">{rowActionsLabel}</span>
							</th>
						)}
					</tr>
				</thead>

				<tbody>
					{rows.map((row, index) => {
						const id = rowKey(row);
						const isSelected = selected.has(id);

						return (
							<tr
								key={id}
								className={cn(
									borders !== "none" && "border-b border-border",
									borders === "all" &&
										"[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
									striped && index % 2 === 1 && "bg-bg-subtle",
									"transition-colors duration-fast hover:bg-neutral-soft",
									/* Selection wins over the stripe, so the selected row still
									   reads as selected on an even row. */
									isSelected && "bg-accent-soft",
								)}
							>
								{selectable && (
									<td className={cn(sizes.cell, "w-0")}>
										<Checkbox
											aria-label={rowLabel(row)}
											checked={isSelected}
											onChange={() => toggleRow(id)}
										/>
									</td>
								)}

								{columns.map((column) =>
									column.rowHeader ? (
										<th
											key={column.id}
											scope="row"
											className={cn(
												"font-medium text-text",
												sizes.cell,
												column.wrap ? "text-pretty" : "whitespace-nowrap",
												column.align === "end" ? "text-end" : "text-start",
											)}
										>
											{column.cell(row)}
										</th>
									) : (
										<td
											key={column.id}
											className={cn(
												sizes.cell,
												column.wrap ? "text-pretty" : "whitespace-nowrap",
												column.align === "end" ? "text-end" : "text-start",
											)}
										>
											{column.cell(row)}
										</td>
									),
								)}

								{rowActions && (
									<td className={cn("w-0 text-end", sizes.cell)}>
										<div className="flex items-center justify-end gap-1">
											{rowActions(row)}
										</div>
									</td>
								)}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
