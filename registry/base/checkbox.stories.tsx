import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Checkbox } from "@/components/ui/base/checkbox";

const meta = {
	title: "Base/Checkbox",
	component: Checkbox,
	args: {
		label: "Email me about updates",
		tone: "primary",
		size: "md",
		indeterminate: false,
		onChange: fn(),
	},
	argTypes: {
		label: {
			control: "text",
			description: "Visible label; omit + aria-label for box-only",
		},
		description: {
			control: "text",
			description: "Muted helper line under the label",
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
			description: "Check color via accent-color",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Box and text size",
		},
		indeterminate: {
			control: "boolean",
			description: "Mixed state for select-all parents",
		},
		disabled: { control: "boolean" },
	},
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		/* Clicking the LABEL toggles the box — proves the pairing is real. */
		const box = canvas.getByRole("checkbox", {
			name: "Email me about updates",
		});
		await userEvent.click(canvas.getByText("Email me about updates"));
		await expect(box).toBeChecked();
		await expect(args.onChange).toHaveBeenCalledOnce();
	},
};

export const WithDescription: Story = {
	args: {
		label: "Enable notifications",
		description: "We only send one digest per week — no marketing.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const box = canvas.getByRole("checkbox", { name: "Enable notifications" });
		/* The helper line is announced with the control, not just visually near it. */
		await expect(box).toHaveAccessibleDescription(
			"We only send one digest per week — no marketing.",
		);
	},
};

export const Indeterminate: Story = {
	args: { label: "Select all", indeterminate: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const box = canvas.getByRole("checkbox", { name: "Select all" });
		await expect(box).toHaveProperty("indeterminate", true);
	},
};

export const Disabled: Story = {
	args: { label: "Locked by your plan", disabled: true, defaultChecked: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("checkbox")).toBeDisabled();
	},
};

/** Every tone the check can take (pre-checked to show the color). */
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
				<Checkbox
					{...args}
					key={tone}
					tone={tone}
					label={tone}
					defaultChecked
				/>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Checkbox
					{...args}
					key={size}
					size={size}
					label={`Size ${size}`}
					defaultChecked
				/>
			))}
		</div>
	),
};

/** Box only — no visible label, named via aria-label instead. */
export const NamedByAriaLabel: Story = {
	args: { label: undefined, "aria-label": "Select row" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("checkbox", { name: "Select row" }),
		).toBeVisible();
	},
};

/** description without label: the id must not dangle (nothing renders it). */
export const DescriptionWithAriaLabel: Story = {
	args: {
		label: undefined,
		description: "Ignored without a visible label.",
		"aria-label": "Standalone",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const box = canvas.getByRole("checkbox", { name: "Standalone" });
		await expect(box).not.toHaveAttribute("aria-describedby");
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Space toggles, because it is a real checkbox and not a styled div. */
export const KeyboardToggles: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const box = canvas.getByRole("checkbox");
		await userEvent.tab();
		await expect(box).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(box).toBeChecked();
	},
};
