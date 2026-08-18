import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Radio, RadioGroup } from "@/components/ui/base/radio";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
	title: "Base/Radio",
	component: RadioGroup,
	args: {
		label: "Billing cycle",
		tone: "primary",
		size: "md",
		orientation: "vertical",
	},
	argTypes: {
		label: {
			control: "text",
			description: "Group caption (the fieldset legend)",
		},
		tone: {
			control: "select",
			options: [...TONES],
			description: "Dot color via accent-color, inherited by every option",
		},
		size: {
			control: "select",
			options: [...SIZES],
			description: "Control and text size, inherited by every option",
		},
		orientation: {
			control: "select",
			options: ["vertical", "horizontal"],
			description: "Stack or row layout",
		},
	},
	render: (args) => (
		<RadioGroup {...args}>
			<Radio value="monthly" label="Monthly" defaultChecked />
			<Radio value="yearly" label="Yearly" description="Two months free." />
		</RadioGroup>
	),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A named group, so a screen reader announces the question before the options. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* Fieldset semantics — the group is named, the options are radios in it. */
		await expect(
			canvas.getByRole("group", { name: "Billing cycle" }),
		).toBeVisible();
		const yearly = canvas.getByRole("radio", { name: "Yearly" });
		await userEvent.click(canvas.getByText("Yearly"));
		await expect(yearly).toBeChecked();
		await expect(
			canvas.getByRole("radio", { name: "Monthly" }),
		).not.toBeChecked();
		await expect(yearly).toHaveAccessibleDescription("Two months free.");
	},
};

function ControlledDemo() {
	const [plan, setPlan] = useState("monthly");
	return (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			<RadioGroup label="Billing cycle" value={plan} onValueChange={setPlan}>
				<Radio value="monthly" label="Monthly" />
				<Radio value="yearly" label="Yearly" />
			</RadioGroup>
			<output>Selected: {plan}</output>
		</div>
	);
}

/** Group-level value/onValueChange — one state hook for the whole set. */
export const Controlled: Story = {
	render: () => <ControlledDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Yearly"));
		await expect(canvas.getByText("Selected: yearly")).toBeVisible();
	},
};

/** For two or three short options that read as one line — sizes, a billing cycle. */
export const Horizontal: Story = {
	args: { orientation: "horizontal", label: "Size" },
	render: (args) => (
		<RadioGroup {...args}>
			<Radio value="s" label="S" />
			<Radio value="m" label="M" defaultChecked />
			<Radio value="l" label="L" />
		</RadioGroup>
	),
};

/**
 * HTML has no required fieldset, so the group marks every radio in it — one required
 * radio is what makes the whole group required. The asterisk sits on the legend.
 */
export const Required: Story = {
	args: { required: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		for (const radio of canvas.getAllByRole("radio")) {
			await expect(radio).toBeRequired();
		}
	},
};

/** Every tone (each group pre-selected to show the dot color). */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
			{TONES.map((tone) => (
				<RadioGroup {...args} key={tone} tone={tone} label={tone}>
					<Radio value="a" label="Selected" defaultChecked />
					<Radio value="b" label="Unselected" />
				</RadioGroup>
			))}
		</div>
	),
};

/** Control and label together, matched to the other form controls at the same step. */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
			{SIZES.map((size) => (
				<RadioGroup {...args} key={size} size={size} label={`Size ${size}`}>
					<Radio value="a" label="Option" defaultChecked />
				</RadioGroup>
			))}
		</div>
	),
};

/** Disabling the group disables every option — native fieldset behavior. */
export const DisabledGroup: Story = {
	args: { disabled: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		for (const radio of canvas.getAllByRole("radio")) {
			await expect(radio).toBeDisabled();
		}
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * One tab stop for the whole group, then arrows move and select within it — the
 * platform's radio behaviour, which a group of styled divs would have to reinvent.
 */
export const KeyboardMovesWithinTheGroup: Story = {
	render: (args) => (
		<RadioGroup {...args}>
			<Radio value="monthly" label="Monthly" defaultChecked />
			<Radio value="yearly" label="Yearly" />
		</RadioGroup>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getByRole("radio", { name: "Monthly" })).toHaveFocus();
		await userEvent.keyboard("{ArrowDown}");
		const yearly = canvas.getByRole("radio", { name: "Yearly" });
		await expect(yearly).toHaveFocus();
		await expect(yearly).toBeChecked();
	},
};
