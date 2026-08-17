import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DataGrid } from "@/components/ui/blocks/data-grid";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/blocks/card";
import { Badge } from "@/components/ui/base/badge";
import { Skeleton } from "@/components/ui/base/skeleton";

interface Order {
	id: string;
	ref: string;
	customer: string;
	total: string;
	status: "paid" | "pending" | "refunded";
}

const ORDERS: Order[] = [
	{
		id: "1",
		ref: "#1042",
		customer: "Ada Lovelace",
		total: "₦24,000",
		status: "paid",
	},
	{
		id: "2",
		ref: "#1043",
		customer: "Grace Hopper",
		total: "₦8,500",
		status: "pending",
	},
	{
		id: "3",
		ref: "#1044",
		customer: "Katherine Johnson",
		total: "₦15,200",
		status: "paid",
	},
	{
		id: "4",
		ref: "#1045",
		customer: "Annie Easley",
		total: "₦3,000",
		status: "refunded",
	},
	{
		id: "5",
		ref: "#1046",
		customer: "Mary Jackson",
		total: "₦41,750",
		status: "paid",
	},
];

const STATUS_TONE = {
	paid: "success",
	pending: "warning",
	refunded: "neutral",
} as const;

/* The consumer's card — the grid decides nothing about what is inside it. */
const OrderCard = (order: Order) => (
	<Card as="article" size="md">
		<CardHeader
			action={<Badge tone={STATUS_TONE[order.status]}>{order.status}</Badge>}
		>
			<CardTitle headingLevel={3}>{order.ref}</CardTitle>
			<CardDescription>{order.customer}</CardDescription>
		</CardHeader>
		<p className="font-semibold">{order.total}</p>
	</Card>
);

const meta = {
	title: "Blocks/Display/DataGrid",
	component: DataGrid,
	args: {
		items: ORDERS,
		itemKey: (order: Order) => order.id,
		renderItem: OrderCard,
		label: "Orders",
		minItemWidth: "16rem",
		gap: "md",
		loading: false,
		loadingCount: 6,
	},
	argTypes: {
		items: { control: "object" },
		itemKey: { control: false, description: "Stable identity per row" },
		renderItem: { control: false, description: "Your card, given the row" },
		label: { control: "text", description: "Accessible name for the list" },
		minItemWidth: {
			control: "text",
			description: "Narrowest an item may get before a column drops",
		},
		gap: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Space between items",
		},
		loading: { control: "boolean" },
		loadingCount: { control: "number" },
		loadingLabel: { control: "text", description: "Default loading wording" },
		renderSkeleton: { control: false, description: "Replaces the spinner" },
		emptyLabel: { control: "text", description: "Default empty wording" },
		empty: { control: false, description: "Replaces the empty message" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof DataGrid<Order>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A real list with a name, so a screen reader announces "list, 5 items". */
		const list = canvas.getByRole("list", { name: "Orders" });
		await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
		await expect(
			canvas.getByRole("heading", { level: 3, name: "#1042" }),
		).toBeVisible();
	},
};

/** The default while fetching: a spinner and a line of text, nothing card-shaped. */
export const Loading: Story = {
	args: { loading: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const status = canvas.getByRole("status");
		await expect(status).toHaveTextContent("Loading items…");
		/* No list yet, so nothing pretends to be an item. */
		await expect(canvas.queryByRole("list")).toBeNull();
	},
};

/** Override it with placeholders shaped like your own card. */
export const LoadingWithSkeleton: Story = {
	args: {
		loading: true,
		loadingCount: 3,
		renderSkeleton: () => (
			<Card size="md">
				<Skeleton className="h-5 w-24" />
				<Skeleton className="h-4 w-40" />
				<Skeleton className="h-5 w-20" />
			</Card>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("list", { name: "Orders" });
		await expect(list).toHaveAttribute("aria-busy", "true");
		await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
	},
};

/** The default when there is nothing: one muted line, overridable. */
export const Empty: Story = {
	args: { items: [] },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("No items to show")).toBeVisible();
		await expect(canvas.queryByRole("list")).toBeNull();
	},
};

export const EmptyOverridden: Story = {
	args: {
		items: [],
		empty: (
			<Card size="lg" variant="outline">
				<CardTitle headingLevel={3}>No orders yet</CardTitle>
				<CardDescription>
					Orders appear here as soon as the first one is placed.
				</CardDescription>
			</Card>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* No empty list left behind for a screen reader to announce. */
		await expect(canvas.queryByRole("list")).toBeNull();
		await expect(canvas.getByText("No orders yet")).toBeVisible();
	},
};

export const Gaps: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "2rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((gap) => (
				<div key={gap} style={{ display: "grid", gap: "0.5rem" }}>
					<p className="font-semibold text-muted">gap={gap}</p>
					<DataGrid
						{...args}
						gap={gap}
						label={`Orders at ${gap}`}
						items={ORDERS.slice(0, 2)}
					/>
				</div>
			))}
		</div>
	),
};
