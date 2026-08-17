import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
	SegmentedControl,
	type SegmentedControlOption,
} from "@/components/ui/blocks/segmented-control";

const SORTS: SegmentedControlOption[] = [
	{ value: "newest", label: "Newest" },
	{ value: "popular", label: "Popular" },
	{ value: "price", label: "Price" },
];

const GridIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<rect width="7" height="7" x="3" y="3" rx="1" />
		<rect width="7" height="7" x="14" y="3" rx="1" />
		<rect width="7" height="7" x="14" y="14" rx="1" />
		<rect width="7" height="7" x="3" y="14" rx="1" />
	</svg>
);

const ListIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M3 6h18" />
		<path d="M3 12h18" />
		<path d="M3 18h18" />
	</svg>
);

const meta = {
	title: "Blocks/Disclosure/SegmentedControl",
	component: SegmentedControl,
	args: {
		label: "Sort by",
		options: SORTS,
		name: "sort",
		defaultValue: "newest",
		tone: "primary",
		size: "md",
		radius: "pill",
		hideLabel: false,
		fullWidth: false,
		disabled: false,
	},
	argTypes: {
		label: { control: "text", description: "Legend — what is being chosen" },
		hideLabel: {
			control: "boolean",
			description: "Keeps the legend for AT only",
		},
		options: { control: "object" },
		name: {
			control: "text",
			description: "Radio group name; also the form key",
		},
		defaultValue: {
			control: "text",
			description: "Uncontrolled starting value",
		},
		value: {
			control: false,
			description: "Controlled value — pair with onChange",
		},
		tone: {
			control: "select",
			options: [
				"primary",
				"secondary",
				"neutral",
				"success",
				"warning",
				"danger",
				"info",
			],
			description: "Color of the selected segment",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Segment height, padding and text size",
		},
		radius: {
			control: "select",
			options: [
				"none",
				"xs",
				"sm",
				"md",
				"lg",
				"xl",
				"2xl",
				"3xl",
				"full",
				"pill",
			],
			description: "Corner rounding of the track",
		},
		fullWidth: { control: "boolean" },
		disabled: { control: "boolean" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uncontrolled: real radios in a fieldset, working with no JavaScript. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const group = canvas.getByRole("group", { name: "Sort by" });
		await expect(group).toBeVisible();
		const radios = canvas.getAllByRole("radio");
		await expect(radios).toHaveLength(3);
		await expect(canvas.getByRole("radio", { name: "Newest" })).toBeChecked();

		await userEvent.click(canvas.getByText("Price"));
		await expect(canvas.getByRole("radio", { name: "Price" })).toBeChecked();
		await expect(
			canvas.getByRole("radio", { name: "Newest" }),
		).not.toBeChecked();
	},
};

export const Controlled: Story = {
	args: { onChange: fn() },
	render: function Render(args) {
		const [value, setValue] = useState("popular");
		return (
			<SegmentedControl
				{...args}
				value={value}
				onChange={(next) => {
					setValue(next);
					args.onChange?.(next);
				}}
			/>
		);
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Price"));
		await expect(args.onChange).toHaveBeenCalledWith("price");
		await expect(canvas.getByRole("radio", { name: "Price" })).toBeChecked();
	},
};

/** The legend can be hidden visually — never removed. */
export const HiddenLabel: Story = {
	args: { hideLabel: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("group", { name: "Sort by" })).toBeVisible();
	},
};

export const WithIcons: Story = {
	args: {
		label: "View",
		name: "view",
		defaultValue: "grid",
		options: [
			{ value: "grid", label: "Grid", icon: <GridIcon /> },
			{ value: "list", label: "List", icon: <ListIcon /> },
		],
	},
};

/** Fills its container, splitting the width evenly — the usual mobile filter bar. */
export const FullWidth: Story = {
	args: { fullWidth: true },
	render: (args) => (
		<div style={{ maxWidth: "24rem" }}>
			<SegmentedControl {...args} />
		</div>
	),
};

export const SingleOptionDisabled: Story = {
	args: {
		options: [
			{ value: "newest", label: "Newest" },
			{ value: "popular", label: "Popular", disabled: true },
			{ value: "price", label: "Price" },
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("radio", { name: "Popular" })).toBeDisabled();
	},
};

export const Disabled: Story = {
	args: { disabled: true },
};

export const ManyOptions: Story = {
	args: {
		label: "Period",
		name: "period",
		defaultValue: "1m",
		options: ["1d", "1w", "1m", "3m", "1y", "All"].map((v) => ({
			value: v.toLowerCase(),
			label: v,
		})),
	},
};

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(
				[
					"primary",
					"secondary",
					"neutral",
					"success",
					"warning",
					"danger",
					"info",
				] as const
			).map((tone) => (
				<SegmentedControl
					{...args}
					key={tone}
					tone={tone}
					name={`tone-${tone}`}
					label={tone}
				/>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<SegmentedControl
					{...args}
					key={size}
					size={size}
					name={`size-${size}`}
					label={size}
				/>
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(
				[
					"none",
					"xs",
					"sm",
					"md",
					"lg",
					"xl",
					"2xl",
					"3xl",
					"full",
					"pill",
				] as const
			).map((radius) => (
				<SegmentedControl
					{...args}
					key={radius}
					radius={radius}
					name={`radius-${radius}`}
					label={radius}
				/>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Arrow keys move the selection, because a radio group already does that. */
export const KeyboardSelection: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const first = canvas.getByRole("radio", { name: "Newest" });
		first.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(canvas.getByRole("radio", { name: "Popular" })).toBeChecked();
	},
};
