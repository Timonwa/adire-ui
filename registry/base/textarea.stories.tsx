import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Textarea } from "@/components/ui/base/textarea";

const meta = {
	title: "Base/Textarea",
	component: Textarea,
	args: {
		label: "Release notes",
		placeholder: "What changed in this version?",
		size: "md",
		rows: 3,
		onChange: fn(),
	},
	argTypes: {
		label: {
			control: "text",
			description: "Visible label; omit + aria-label for bare fields",
		},
		description: { control: "text", description: "Muted helper line" },
		error: {
			control: "text",
			description: "Error message — aria-invalid + danger styling",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Padding and text size",
		},
		rows: { control: "number", description: "Initial visible rows" },
		autoGrow: {
			control: "boolean",
			description: "Grows with content, no manual resize",
		},
		maxRows: { control: "number", description: "Upper bound for autoGrow" },
		showCount: {
			control: "boolean",
			description: "Character counter at the reading end",
		},
		maxLength: { control: "number" },
		disabled: { control: "boolean" },
	},
	render: (args) => (
		<div style={{ width: "24rem" }}>
			<Textarea {...args} />
		</div>
	),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox", { name: "Release notes" });
		await userEvent.type(field, "Fixed the thing.");
		await expect(field).toHaveValue("Fixed the thing.");
		await expect(args.onChange).toHaveBeenCalled();
	},
};

export const WithDescription: Story = {
	args: { description: "Markdown is supported." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("textbox", { name: "Release notes" }),
		).toHaveAccessibleDescription("Markdown is supported.");
	},
};

export const WithError: Story = {
	args: { error: "Release notes cannot be empty." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox", { name: "Release notes" });
		await expect(field).toHaveAttribute("aria-invalid", "true");
		await expect(field).toHaveAccessibleDescription(
			"Release notes cannot be empty.",
		);
	},
};

/** Counter — turns danger at the limit. */
export const WithCount: Story = {
	args: { showCount: true, maxLength: 40, description: "Keep it short." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.type(canvas.getByRole("textbox"), "Twelve chars");
		await expect(canvas.getByText("12/40")).toBeVisible();
	},
};

/** Grows as you type instead of scrolling. */
export const AutoGrow: Story = {
	args: {
		autoGrow: true,
		maxRows: 8,
		rows: 2,
		description: "Grows up to 8 rows.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox");
		const before = field.clientHeight;
		await userEvent.type(field, "One\nTwo\nThree\nFour");
		await expect(field.clientHeight).toBeGreaterThan(before);
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", width: "24rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Textarea
					{...args}
					key={size}
					size={size}
					label={`Size ${size}`}
					rows={2}
				/>
			))}
		</div>
	),
};

export const Disabled: Story = {
	args: { disabled: true, defaultValue: "Locked content" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("textbox", { name: "Release notes" }),
		).toBeDisabled();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Reachable by Tab, and typing lands in it — no focus trap, no lost keystrokes. */
export const KeyboardReaches: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		const field = canvas.getByRole("textbox");
		await expect(field).toHaveFocus();
		await userEvent.keyboard("typed");
		await expect(field).toHaveValue("typed");
	},
};
