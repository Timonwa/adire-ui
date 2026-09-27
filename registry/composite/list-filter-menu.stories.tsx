import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
	ListFilterMenu,
	type ListFilterGroup,
} from "@/components/ui/composite/list-filter-menu";

const STATUSES = [
	{ value: "", label: "Any status" },
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
	{ value: "archived", label: "Archived" },
];

const AUTHORS = [
	{ value: "", label: "Any author" },
	{ value: "ada", label: "Ada Lovelace" },
	{ value: "grace", label: "Grace Hopper" },
];

const SORTS = [
	{ value: "name", label: "Name" },
	{ value: "installs", label: "Installs" },
	{ value: "updatedAt", label: "Last updated" },
];

const FILTERS: ListFilterGroup[] = [
	{
		key: "status",
		label: "Status",
		options: STATUSES,
		value: "",
		onChange: fn(),
	},
	{
		key: "author",
		label: "Author",
		options: AUTHORS,
		value: "",
		onChange: fn(),
	},
];

const meta = {
	title: "Composite/Overlay/ListFilterMenu",
	component: ListFilterMenu,
	args: {
		filters: FILTERS,
		sortOptions: SORTS,
		sortBy: "name",
		sortOrder: "asc",
		isDirty: false,
		busy: false,
		onSortChange: fn(),
		onReset: fn(),
	},
	argTypes: {
		filters: {
			control: false,
			description: "One group per field the list narrows by",
		},
		sortOptions: { control: false, description: "Fields the list can sort on" },
		sortBy: { control: "text" },
		sortOrder: { control: "inline-radio", options: ["asc", "desc"] },
		isDirty: {
			control: "boolean",
			description: "Anything narrowed or re-sorted — shows the dot and Clear",
		},
		busy: { control: "boolean", description: "Disables every control inside" },
		label: { control: "text", description: "Names the button and the panel" },
		appliedLabel: {
			control: "text",
			description: "Added to the button's name while filters are applied",
		},
		sortByLabel: { control: "text" },
		orderLabel: { control: "text" },
		ascendingLabel: { control: "text" },
		descendingLabel: { control: "text" },
		resetLabel: { control: "text" },
	},
	parameters: { layout: "centered" },
} satisfies Meta<typeof ListFilterMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every control behind one button, so a toolbar stays one button wide. */
export const Default: Story = {};

/**
 * Applied filters are out of sight inside the panel, so the trigger carries a dot
 * and says so in its name, and Clear appears.
 */
export const Filtered: Story = {
	args: { isDirty: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: /filters applied/i }),
		).toBeVisible();
	},
};

/** Any number of filters: a list with one passes one, a list with four passes four. */
export const OneFilter: Story = {
	args: { filters: [FILTERS[0]!] },
};

/** Clearing is offered only when there is something to clear. */
export const Clearing: Story = {
	args: { isDirty: true, onReset: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: /filter and sort/i }),
		);
		await waitFor(() =>
			expect(
				canvas.getByRole("group", { name: "Filter and sort" }),
			).toBeVisible(),
		);
		await userEvent.click(
			canvas.getByRole("button", { name: "Clear filters" }),
		);
		await expect(args.onReset).toHaveBeenCalled();
	},
};

/** Nothing inside can be touched while the list is fetching the next set. */
export const Busy: Story = {
	args: { busy: true, isDirty: true },
	render: function Render(args) {
		const [order, setOrder] = useState<"asc" | "desc">("asc");
		return (
			<ListFilterMenu
				{...args}
				sortOrder={order}
				onSortChange={(_, next) => setOrder(next)}
			/>
		);
	},
};

/** Every word it shows can be replaced, for a UI that isn't in English. */
export const CustomWording: Story = {
	args: {
		isDirty: true,
		label: "Filtrer et trier",
		appliedLabel: "filtres appliqués",
		sortByLabel: "Trier par",
		orderLabel: "Ordre",
		ascendingLabel: "Croissant",
		descendingLabel: "Décroissant",
		resetLabel: "Effacer les filtres",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", {
				name: "Filtrer et trier, filtres appliqués",
			}),
		);
		await waitFor(() =>
			expect(
				canvas.getByRole("group", { name: "Filtrer et trier" }),
			).toBeVisible(),
		);
		await expect(
			canvas.getByRole("button", { name: "Effacer les filtres" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("radio", { name: "Décroissant" }),
		).toBeInTheDocument();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The panel is a named group holding every control, so a screen reader is told
 * what it has opened rather than being dropped into a run of loose selects.
 */
export const PanelIsNamed: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: /filter and sort/i }),
		);
		const panel = canvas.getByRole("group", { name: "Filter and sort" });
		await waitFor(() => expect(panel).toBeVisible());
		/* Each filter names its own control; Order is a fieldset of radios, so it
		   is a group rather than a select. */
		await expect(
			within(panel).getByRole("combobox", { name: "Status" }),
		).toBeVisible();
		await expect(
			within(panel).getByRole("combobox", { name: "Author" }),
		).toBeVisible();
		await expect(
			within(panel).getByRole("combobox", { name: "Sort by" }),
		).toBeVisible();
		await expect(
			within(panel).getByRole("group", { name: "Order" }),
		).toBeVisible();
	},
};

/** The tip is the button's name, so a screen reader reads it once, not twice. */
export const TriggerNameIsReadOnce: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Filter and sort" });
		trigger.focus();
		await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
		await expect(trigger).not.toHaveAttribute("aria-describedby");
		await expect(trigger).toHaveAccessibleName("Filter and sort");
	},
};
