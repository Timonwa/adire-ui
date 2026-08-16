import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ProgressBar } from "@/components/ui/base/progress-bar";

const meta = {
	title: "Base/ProgressBar",
	component: ProgressBar,
	args: {
		value: 62,
		label: "Uploading photos",
		showValue: false,
		tone: "primary",
		size: "md",
		radius: "pill",
	},
	argTypes: {
		value: {
			control: { type: "range", min: 0, max: 100 },
			description: "0-max; unset = indeterminate",
		},
		max: { control: "number" },
		label: {
			control: "text",
			description: "Accessible name — what is progressing",
		},
		showValue: {
			control: "boolean",
			description: "Visible percentage at the end",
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
			description: "Track and fill color family",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Bar thickness",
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
			description: "Corner rounding",
		},
	},
	render: (args) => (
		<div style={{ width: "20rem" }}>
			<ProgressBar {...args} />
		</div>
	),
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
		/* Real progress semantics — a screen reader hears the numbers. */
		await expect(bar).toHaveAttribute("aria-valuenow", "62");
		await expect(bar).toHaveAttribute("aria-valuemax", "100");
	},
};

export const WithValue: Story = {
	args: { showValue: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("62%")).toBeVisible();
	},
};

/** No value — the sweeping unknown-duration state. */
export const Indeterminate: Story = {
	args: { value: undefined },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
		await expect(bar).not.toHaveAttribute("aria-valuenow");
	},
};

/** Every tone — track and fill move together. */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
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
				<ProgressBar
					{...args}
					key={tone}
					tone={tone}
					label={`${tone} progress`}
				/>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<ProgressBar
					{...args}
					key={size}
					size={size}
					label={`${size} progress`}
				/>
			))}
		</div>
	),
};

export const Radii: Story = {
	args: { size: "2xl" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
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
				<ProgressBar
					{...args}
					key={radius}
					radius={radius}
					label={`${radius} progress`}
				/>
			))}
		</div>
	),
};

/** Values clamp — never overflows the track or reports beyond max. */
export const Clamped: Story = {
	args: { value: 250, showValue: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("progressbar")).toHaveAttribute(
			"aria-valuenow",
			"100",
		);
	},
};
