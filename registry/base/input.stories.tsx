import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Input } from "@/components/ui/base/input";

function MailIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<rect x="3" y="5" width="18" height="14" rx="2" />
			<path d="m3 7 9 6 9-6" />
		</svg>
	);
}

const meta = {
	title: "Base/Input",
	component: Input,
	args: {
		label: "Email",
		placeholder: "you@example.com",
		size: "md",
		onChange: fn(),
	},
	argTypes: {
		label: {
			control: "text",
			description: "Visible label; omit + aria-label for bare fields",
		},
		description: {
			control: "text",
			description: "Muted helper line under the field",
		},
		error: {
			control: "text",
			description: "Error message — aria-invalid + danger styling",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Field height (matches the Button ladder)",
		},
		required: {
			control: "boolean",
			description: "Adds the * marker and native required",
		},
		disabled: { control: "boolean" },
		type: { control: "text", description: "Any native input type" },
	},
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox", { name: "Email" });
		await userEvent.type(field, "ada@lovelace.dev");
		await expect(field).toHaveValue("ada@lovelace.dev");
		await expect(args.onChange).toHaveBeenCalled();
	},
};

export const WithDescription: Story = {
	args: { description: "We never share your email." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("textbox", { name: "Email" }),
		).toHaveAccessibleDescription("We never share your email.");
	},
};

export const WithError: Story = {
	args: {
		error: "That email address is already in use.",
		defaultValue: "taken@example.com",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("textbox", { name: "Email" });
		/* Invalid state is announced, and the message is the field's description. */
		await expect(field).toHaveAttribute("aria-invalid", "true");
		await expect(field).toHaveAccessibleDescription(
			"That email address is already in use.",
		);
	},
};

/**
 * Both lines, when both are given: an error says what went wrong, the hint still says
 * what the rule is. `aria-describedby` points at both.
 */
export const WithDescriptionAndError: Story = {
	args: {
		description: "We never share your email.",
		error: "Enter a valid email address.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText(/never share/)).toBeVisible();
		await expect(canvas.getByRole("alert")).toHaveTextContent(
			"Enter a valid email address.",
		);
		const described = canvas
			.getByRole("textbox")
			.getAttribute("aria-describedby");
		await expect(described?.split(" ")).toHaveLength(2);
	},
};

export const Required: Story = {
	args: { required: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("textbox", { name: /Email/ })).toBeRequired();
	},
};

/** Start/end adornments — logical positions, so they mirror in RTL. */
export const WithStartAndEndContent: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
			<Input {...args} label="Email" start={<MailIcon />} />
			<Input
				{...args}
				label="Price"
				type="number"
				placeholder="0.00"
				start={<span>$</span>}
			/>
			<Input
				{...args}
				label="Domain"
				placeholder="acme"
				end={<span>.com</span>}
			/>
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Input {...args} key={size} size={size} label={`Size ${size}`} />
			))}
		</div>
	),
};

export const Disabled: Story = {
	args: { disabled: true, defaultValue: "Locked value" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("textbox", { name: "Email" })).toBeDisabled();
	},
};

/** Bare field — no visible label, named via aria-label. */
export const NamedByAriaLabel: Story = {
	args: { label: undefined, "aria-label": "Search" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("textbox", { name: "Search" })).toBeVisible();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Reachable by Tab, and typing lands in it. */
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
