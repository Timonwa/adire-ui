import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AnchorHTMLAttributes } from "react";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
	DataTable,
	type DataColumn,
	type DataTableProps,
	type DataTableSort,
} from "@/components/ui/blocks/data-table";
import { Badge } from "@/components/ui/base/badge";
import { Button } from "@/components/ui/base/button";

interface Order {
	id: string;
	ref: string;
	customer: string;
	total: number;
	status: "paid" | "pending" | "refunded";
}

const ORDERS: Order[] = [
	{
		id: "1",
		ref: "#1042",
		customer: "Ada Lovelace",
		total: 24000,
		status: "paid",
	},
	{
		id: "2",
		ref: "#1043",
		customer: "Grace Hopper",
		total: 8500,
		status: "pending",
	},
	{
		id: "3",
		ref: "#1044",
		customer: "Katherine Johnson",
		total: 15200,
		status: "paid",
	},
	{
		id: "4",
		ref: "#1045",
		customer: "Annie Easley",
		total: 3000,
		status: "refunded",
	},
];

const STATUS_TONE = {
	paid: "success",
	pending: "warning",
	refunded: "neutral",
} as const;

const money = (value: number) => `₦${value.toLocaleString("en-NG")}`;

const COLUMNS: DataColumn<Order>[] = [
	{
		id: "ref",
		header: "Order",
		cell: (o) => o.ref,
		rowHeader: true,
		sortable: true,
	},
	{
		id: "customer",
		header: "Customer",
		cell: (o) => o.customer,
		sortable: true,
	},
	{
		id: "total",
		header: "Total",
		cell: (o) => money(o.total),
		align: "end",
		sortable: true,
	},
	{
		id: "status",
		header: "Status",
		cell: (o) => <Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge>,
	},
];

/* A concrete instance for the stories: Storybook cannot carry a generic's type
   parameter through meta, so Row would widen to unknown and every row callback
   would lose its type. */
const OrderTable = (props: DataTableProps<Order>) => <DataTable {...props} />;

const meta = {
	title: "Blocks/Display/DataTable",
	component: OrderTable,
	args: {
		columns: COLUMNS,
		rows: ORDERS,
		rowKey: (order: Order) => order.id,
		caption: "Recent orders",
		showCaption: false,
		size: "md",
		striped: false,
		borders: "rows",
		loading: false,
		stickyHeader: false,
	},
	argTypes: {
		columns: { control: false, description: "Column definitions, in order" },
		rows: { control: false },
		rowKey: { control: false, description: "Stable identity per row" },
		caption: { control: "text", description: "Names the table — required" },
		showCaption: {
			control: "boolean",
			description: "Shows the caption; it is the table's name, not a title",
		},
		headerFilled: { control: "boolean", description: "Tints the header row" },
		footerFilled: { control: "boolean", description: "Tints the footer row" },
		maxHeight: {
			control: "text",
			description: "Caps the height and scrolls the body — sticky needs it",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Cell padding and text size — the table's density",
		},
		striped: { control: "boolean", description: "Tints alternate rows" },
		borders: {
			control: "inline-radio",
			options: ["none", "rows", "all"],
			description: "Which rules the table draws",
		},
		sort: {
			control: false,
			description: "Current sort; the table never sorts",
		},
		onSortChange: { control: false },
		loading: { control: "boolean" },
		loadingLabel: { control: "text" },
		emptyLabel: { control: "text" },
		empty: { control: false },
		stickyHeader: { control: "boolean" },
		selectedIds: { control: false },
		onSelectionChange: { control: false },
		rowLabel: { control: false, description: "Names one row's checkbox" },
		rowActions: { control: false, description: "Controls for one row" },
		rowHref: { control: false, description: "Makes each row open a page" },
		linkAs: { control: false },
		rowActionsLabel: { control: "text" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof OrderTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A named table with real column headers. */
		const table = canvas.getByRole("table", { name: "Recent orders" });
		await expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
		await expect(within(table).getAllByRole("row")).toHaveLength(5);
	},
};

/** The first cell names its row, so a screen reader can say which row it is in. */
export const RowsAreNamed: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("rowheader", { name: "#1042" }),
		).toBeVisible();
	},
};

/** Sorting is reported, never performed — the caller decides what that means. */
export const Sorting: Story = {
	args: { onSortChange: fn() },
	render: function Render(args) {
		const [sort, setSort] = useState<DataTableSort | undefined>({
			columnId: "total",
			direction: "desc",
		});
		const sorted = [...ORDERS].sort((a, b) => {
			if (!sort) return 0;
			const factor = sort.direction === "asc" ? 1 : -1;
			if (sort.columnId === "total") return (a.total - b.total) * factor;
			const key = sort.columnId as "ref" | "customer" | "status";
			return String(a[key]).localeCompare(String(b[key])) * factor;
		});
		return (
			<OrderTable
				{...args}
				rows={sorted}
				sort={sort}
				onSortChange={(next) => {
					setSort(next);
					args.onSortChange?.(next);
				}}
			/>
		);
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		/* The sorted column says which way; the rest say "none". */
		const total = canvas.getByRole("columnheader", { name: /Total/ });
		await expect(total).toHaveAttribute("aria-sort", "descending");
		await expect(
			canvas.getByRole("columnheader", { name: /Customer/ }),
		).toHaveAttribute("aria-sort", "none");

		/* desc → unsorted → asc: the third state is the way back to the original
		   order, which a two-way toggle never offers. */
		await userEvent.click(canvas.getByRole("button", { name: /Total/ }));
		await expect(args.onSortChange).toHaveBeenCalledWith(undefined);
		await expect(total).toHaveAttribute("aria-sort", "none");

		await userEvent.click(canvas.getByRole("button", { name: /Total/ }));
		await expect(args.onSortChange).toHaveBeenCalledWith({
			columnId: "total",
			direction: "asc",
		});
		await expect(total).toHaveAttribute("aria-sort", "ascending");
	},
};

/** Status is never on the sortable columns' colour alone — aria-sort carries it. */
export const UnsortableColumnsSaySoNothing: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const status = canvas.getByRole("columnheader", { name: "Status" });
		await expect(status).not.toHaveAttribute("aria-sort");
	},
};

export const Selection: Story = {
	/* All three together: the type union will not accept selection without a
	   per-row label, which is the point of it. */
	args: {
		selectedIds: ["2"],
		rowLabel: (order: Order) => `Select order ${order.ref}`,
		onSelectionChange: fn(),
	},
	render: function Render(args) {
		const [ids, setIds] = useState<string[]>(["2"]);
		return (
			<div style={{ display: "grid", gap: "0.75rem" }}>
				{ids.length > 0 && (
					<div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
						<span className="text-muted text-sm">{ids.length} selected</span>
						<Button size="sm" tone="danger" variant="soft">
							Refund
						</Button>
					</div>
				)}
				<OrderTable
					{...args}
					selectedIds={ids}
					rowLabel={(order) => `Select order ${order.ref}`}
					onSelectionChange={(next) => {
						setIds(next);
						args.onSelectionChange?.(next);
					}}
				/>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* Every row's checkbox says which row it selects. */
		const row = canvas.getByRole("checkbox", { name: "Select order #1042" });
		await expect(row).not.toBeChecked();
		await userEvent.click(row);
		await expect(row).toBeChecked();

		/* Some but not all selected, so select-all is indeterminate. */
		const all = canvas.getByRole("checkbox", { name: "Select all rows" });
		await expect(all).toBePartiallyChecked();

		await userEvent.click(all);
		await expect(
			canvas.getByRole("checkbox", { name: "Select order #1045" }),
		).toBeChecked();
	},
};

/** The count is announced, so selecting with a screen reader is not silent. */
export const SelectionCountIsAnnounced: Story = {
	args: {
		selectedIds: ["1", "3"],
		rowLabel: (order: Order) => `Select order ${order.ref}`,
		onSelectionChange: fn(),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status")).toHaveTextContent(
			"2 of 4 selected",
		);
	},
};

/**
 * The table owns the actions column, its hidden header and its alignment; the
 * controls are yours. Each is named per row, so a screen reader does not hear
 * four buttons called "Edit".
 */
export const RowActions: Story = {
	args: {
		rowActions: (order: Order) => (
			<>
				<Button size="xs" variant="soft">
					{`Edit ${order.ref}`}
				</Button>
				<Button size="xs" variant="ghost" tone="danger">
					{`Refund ${order.ref}`}
				</Button>
			</>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* The column is named even though its header shows nothing. */
		await expect(
			canvas.getByRole("columnheader", { name: "Actions" }),
		).toBeInTheDocument();
		await expect(
			canvas.getByRole("button", { name: "Edit #1042" }),
		).toBeVisible();
	},
};

/**
 * Each row opens a page through a real link that stretches across the row. A
 * control inside the row sits above that overlay, so clicking it acts on the
 * control and never follows the row — there is no row handler to propagate to.
 */
export const LinkedRows: Story = {
	args: {
		rowHref: (order: Order) => `/orders/${order.id}`,
		rowActions: (order: Order) => (
			<Button size="xs" variant="soft" onClick={fn()}>
				{`Refund ${order.ref}`}
			</Button>
		),
	},
	render: function Render(args) {
		const followed: string[] = [];
		/* A stub router link, so following a row is observable without navigating
		   the Storybook iframe. */
		const StubLink = ({
			href,
			children,
			...rest
		}: AnchorHTMLAttributes<HTMLAnchorElement>) => (
			<a
				{...rest}
				href={href}
				data-followed-count={followed.length}
				onClick={(event) => {
					event.preventDefault();
					followed.push(String(href));
					(event.currentTarget as HTMLElement).setAttribute(
						"data-followed",
						"true",
					);
				}}
			>
				{children}
			</a>
		);
		return <OrderTable {...args} linkAs={StubLink} />;
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const rowLink = canvas.getByRole("link", { name: "#1042" });
		await expect(rowLink).toHaveAttribute("href", "/orders/1");

		/* Clicking the action does not follow the row. */
		await userEvent.click(canvas.getByRole("button", { name: "Refund #1042" }));
		await expect(rowLink).not.toHaveAttribute("data-followed");

		/* Clicking the row does. */
		await userEvent.click(rowLink);
		await expect(rowLink).toHaveAttribute("data-followed", "true");
	},
};

export const Loading: Story = {
	args: { loading: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status")).toHaveTextContent("Loading…");
		await expect(canvas.queryByRole("table")).toBeNull();
	},
};

export const Empty: Story = {
	args: { rows: [] },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Nothing to show yet.")).toBeVisible();
		await expect(canvas.queryByRole("table")).toBeNull();
	},
};

/** Wide tables scroll, and the region is focusable so a keyboard can reach them. */
export const ScrollableRegionIsReachable: Story = {
	render: (args) => (
		<div style={{ maxWidth: "20rem" }}>
			<OrderTable {...args} rows={ORDERS} />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const region = canvas.getByRole("region", { name: "Recent orders" });
		await expect(region).toHaveAttribute("tabindex", "0");
	},
};

/**
 * The caption names the table for a screen reader whether or not it is visible —
 * which is why it is required, and why it is hidden by default.
 */
export const CaptionNamesTheTable: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("table", { name: "Recent orders" }),
		).toBeVisible();
		/* Hidden by default: most tables already sit under a heading. */
		await expect(canvas.getByText("Recent orders")).toHaveClass("sr-only");
	},
};

export const VisibleCaption: Story = {
	args: { showCaption: true },
};

/** The table owns the scroll, which is the only way sticky has anything to stick to. */
export const StickyHeader: Story = {
	args: {
		stickyHeader: true,
		maxHeight: "12rem",
		rows: [...ORDERS, ...ORDERS, ...ORDERS].map((order, index) => ({
			...order,
			id: `${order.id}-${index}`,
		})),
	},
};

/** Totals belong in a tfoot, not a last row that pretends to be a record. */
export const WithFooter: Story = {
	args: {
		columns: COLUMNS.map((column) =>
			column.id === "ref"
				? { ...column, footer: (rows: Order[]) => `${rows.length} orders` }
				: column.id === "total"
					? {
							...column,
							footer: (rows: Order[]) =>
								money(rows.reduce((sum, row) => sum + row.total, 0)),
						}
					: column,
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("₦50,700")).toBeVisible();
		await expect(canvas.getByText("4 orders")).toBeVisible();
	},
};

/** Alternate rows tinted. Decoration only — nothing means anything by stripe. */
export const Striped: Story = {
	args: { striped: true },
};

export const Borders: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["none", "rows", "all"] as const).map((borders) => (
				<div key={borders} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">borders={borders}</p>
					<OrderTable
						{...args}
						borders={borders}
						rows={ORDERS.slice(0, 3)}
						caption={`Recent orders with ${borders} borders`}
					/>
				</div>
			))}
		</div>
	),
};

/**
 * Cells hold one line by default, so the table scrolls rather than squashing a
 * value onto four lines. A column opts into wrapping when its text is prose.
 */
export const WrappingColumn: Story = {
	args: {
		columns: [
			...COLUMNS,
			{
				id: "note",
				header: "Note",
				cell: (o: Order) =>
					`Left at the gate for ${o.customer}, signature not required.`,
				wrap: true,
				width: "16rem",
			},
		],
	},
	render: (args) => (
		<div style={{ maxWidth: "42rem" }}>
			<OrderTable {...args} />
		</div>
	),
};

export const FilledHeaderAndFooter: Story = {
	args: {
		headerFilled: true,
		footerFilled: true,
		borders: "all",
		columns: COLUMNS.map((column) =>
			column.id === "ref"
				? { ...column, footer: (rows: Order[]) => `${rows.length} orders` }
				: column.id === "total"
					? {
							...column,
							footer: (rows: Order[]) =>
								money(rows.reduce((sum, row) => sum + row.total, 0)),
						}
					: column,
		),
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<div key={size} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">size={size}</p>
					<DataTable
						{...args}
						size={size}
						rows={ORDERS.slice(0, 2)}
						caption={`Recent orders at ${size}`}
					/>
				</div>
			))}
		</div>
	),
};
