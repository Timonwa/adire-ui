import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/base/label";

const meta = {
	title: "Base/Label",
	component: Label,
	args: {
		children: "Display name",
		size: "md",
		required: false,
		htmlFor: "demo-field",
	},
	argTypes: {
		children: { control: "text" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Caption text size",
		},
		required: { control: "boolean", description: "Visual * marker" },
		hint: { control: "text", description: "Muted note at the reading end" },
		htmlFor: { control: "text", description: "Always pair with a control id" },
	},
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Composed by hand with a bare input — clicking the label focuses the field. */
export const Default: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
			<Label {...args} />
			<input id="demo-field" aria-label="Display name" />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Display name"));
		await expect(canvas.getByRole("textbox")).toHaveFocus();
	},
};

export const Required: Story = {
	args: { required: true },
};

export const WithHint: Story = {
	args: { hint: "Optional", hintId: "demo-hint" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
			<Label {...args} />
			<input id="demo-field" aria-describedby="demo-hint" />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox");
		/* The hint must NOT join the name — it is a description. */
		await expect(field).toHaveAccessibleName("Display name");
		await expect(field).toHaveAccessibleDescription("Optional");
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Label {...args} key={size} size={size} htmlFor={`f-${size}`}>
					Size {size}
				</Label>
			))}
		</div>
	),
};
