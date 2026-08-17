import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Switch } from "@/components/ui/base/switch";

const meta = {
	title: "Base/Switch",
	component: Switch,
	args: {
		label: "Email notifications",
		tone: "primary",
		size: "md",
		onChange: fn(),
	},
	argTypes: {
		label: {
			control: "text",
			description: "Visible label; omit + aria-label for bare switches",
		},
		description: { control: "text", description: "Muted helper line" },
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
			description: "Checked track color",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Track, thumb, and text size",
		},
		labelPlacement: {
			control: "select",
			options: ["start", "end"],
			description: "Label before or after the control",
		},
		disabled: { control: "boolean" },
	},
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		/* Real switch semantics — announced as a switch, toggled from the label. */
		const toggle = canvas.getByRole("switch", { name: "Email notifications" });
		await expect(toggle).not.toBeChecked();
		await userEvent.click(canvas.getByText("Email notifications"));
		await expect(toggle).toBeChecked();
		await expect(args.onChange).toHaveBeenCalledOnce();
	},
};

export const WithDescription: Story = {
	args: {
		label: "Weekly digest",
		description: "One email, every Monday morning.",
		defaultChecked: true,
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("switch", { name: "Weekly digest" }),
		).toHaveAccessibleDescription("One email, every Monday morning.");
	},
};

/** Label first — sits snug against the control by default. */
export const LabelStart: Story = {
	args: {
		labelPlacement: "start",
		label: "Two-factor authentication",
		description: "Ask for a code on every sign-in.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Two-factor authentication"));
		await expect(
			canvas.getByRole("switch", { name: "Two-factor authentication" }),
		).toBeChecked();
	},
};

/** Every tone (pre-checked to show the track color). */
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
				<Switch {...args} key={tone} tone={tone} label={tone} defaultChecked />
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Switch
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

export const Disabled: Story = {
	args: { disabled: true, defaultChecked: true, label: "Locked by your plan" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("switch")).toBeDisabled();
	},
};

/** Bare switch — named via aria-label. */
export const NamedByAriaLabel: Story = {
	args: { label: undefined, "aria-label": "Dark mode" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("switch", { name: "Dark mode" }),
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
		const toggle = canvas.getByRole("switch", { name: "Standalone" });
		await expect(toggle).not.toHaveAttribute("aria-describedby");
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Space toggles: the switch is a checkbox underneath, so the platform handles it. */
export const KeyboardToggles: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const control = canvas.getByRole("switch");
		await userEvent.tab();
		await expect(control).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(control).toBeChecked();
	},
};
