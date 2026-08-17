import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DualToggle } from "@/components/ui/base/dual-toggle";

const BILLING: [
	{ value: string; label: string },
	{ value: string; label: string },
] = [
	{ value: "monthly", label: "Monthly" },
	{ value: "yearly", label: "Yearly" },
];

const meta = {
	title: "Base/DualToggle",
	component: DualToggle,
	args: {
		label: "Billing period",
		options: BILLING,
		tone: "primary",
		size: "md",
		onChange: fn(),
	},
	argTypes: {
		label: { control: "text", description: "Group name for assistive tech" },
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
			description: "Track color when the end option is selected",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Track, thumb, and label size",
		},
		disabled: { control: "boolean" },
	},
} satisfies Meta<typeof DualToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

function BillingDemo(props: Partial<React.ComponentProps<typeof DualToggle>>) {
	const [period, setPeriod] = useState("monthly");
	return (
		<div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
			<DualToggle
				label="Billing period"
				options={BILLING}
				value={period}
				onChange={setPeriod}
				{...props}
			/>
			<output>Selected: {period}</output>
		</div>
	);
}

/** Click either label or the track — all three select. */
export const Default: Story = {
	render: (args) => <BillingDemo tone={args.tone} size={args.size} />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Yearly"));
		await expect(canvas.getByText("Selected: yearly")).toBeVisible();
		await userEvent.click(canvas.getByText("Monthly"));
		await expect(canvas.getByText("Selected: monthly")).toBeVisible();
	},
};

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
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
				<DualToggle
					{...args}
					key={tone}
					tone={tone}
					value="yearly"
					label={`${tone} billing period`}
				/>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<DualToggle
					{...args}
					key={size}
					size={size}
					value="yearly"
					label={`${size} billing period`}
				/>
			))}
		</div>
	),
};

export const Disabled: Story = {
	args: { disabled: true, value: "yearly" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		for (const radio of canvas.getAllByRole("radio")) {
			await expect(radio).toBeDisabled();
		}
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It is a choice, not a switch: a named radiogroup with two radios. */
export const AnnouncedAsARadioGroup: Story = {
	render: () => <BillingDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("radiogroup", { name: "Billing period" }),
		).toBeVisible();
		await expect(canvas.getByRole("radio", { name: "Monthly" })).toBeChecked();
		await expect(
			canvas.getByRole("radio", { name: "Yearly" }),
		).not.toBeChecked();
		/* No switch role anywhere — that ambiguity is the whole reason this exists. */
		await expect(canvas.queryByRole("switch")).not.toBeInTheDocument();
		/* The track is decoration: exactly two focusable controls (the radios). */
		await expect(canvasElement.querySelectorAll("button").length).toBe(0);
	},
};

/** Arrow keys move between options, like any radio group. */
export const KeyboardMovesSelection: Story = {
	render: () => <BillingDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getByRole("radio", { name: "Monthly" })).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(canvas.getByText("Selected: yearly")).toBeVisible();
	},
};
