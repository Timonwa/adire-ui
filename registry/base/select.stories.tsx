import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Select } from "@/components/ui/base/select";
import { SIZES } from "@/lib/utils/scales";

const meta = {
	title: "Base/Select",
	component: Select,
	args: {
		label: "Country",
		placeholder: "Choose a country…",
		size: "md",
		onChange: fn(),
		children: (
			<>
				<option value="ng">Nigeria</option>
				<option value="gh">Ghana</option>
				<option value="ke">Kenya</option>
			</>
		),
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
		placeholder: {
			control: "text",
			description: "Disabled empty first option",
		},
		size: {
			control: "select",
			options: [...SIZES],
			description: "Field height (matches the Input/Button ladder)",
		},
		required: { control: "boolean" },
		disabled: { control: "boolean" },
		loading: {
			control: "boolean",
			description: "Options still arriving — disabled + spinner",
		},
	},
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The native select: the platform's own menu, which on a phone means the system
 * picker.
 */
export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("combobox", { name: "Country" });
		await userEvent.selectOptions(field, "gh");
		await expect(field).toHaveValue("gh");
		await expect(args.onChange).toHaveBeenCalled();
	},
};

/** Guidance that is not an error, wired as a description so the name stays the label. */
export const WithDescription: Story = {
	args: { description: "Where you currently live." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("combobox", { name: "Country" }),
		).toHaveAccessibleDescription("Where you currently live.");
	},
};

/** The message is announced and the control is marked invalid. */
export const WithError: Story = {
	args: { error: "Pick a country to continue." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("combobox", { name: "Country" });
		await expect(field).toHaveAttribute("aria-invalid", "true");
		await expect(field).toHaveAccessibleDescription(
			"Pick a country to continue.",
		);
	},
};

/** Grouped options — native optgroup works untouched. */
export const Grouped: Story = {
	args: {
		label: "Team member",
		placeholder: "Assign to…",
		children: (
			<>
				<optgroup label="Design">
					<option value="ada">Ada</option>
					<option value="grace">Grace</option>
				</optgroup>
				<optgroup label="Engineering">
					<option value="alan">Alan</option>
					<option value="kat">Katherine</option>
				</optgroup>
			</>
		),
	},
};

/**
 * Required on the control, with the asterisk as the visual echo. Pair it with a
 * placeholder option that has an empty value, or the first real option counts as chosen.
 */
export const Required: Story = {
	args: { required: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("combobox", { name: /Country/ }),
		).toBeRequired();
	},
};

/**
 * Heights from the shared field ladder, so a select and an input at the same step
 * match.
 */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
			{SIZES.map((size) => (
				<Select {...args} key={size} size={size} label={`Size ${size}`} />
			))}
		</div>
	),
};

/** Options still arriving — disabled, spinner in place of the chevron. */
export const Loading: Story = {
	args: { loading: true, placeholder: "Loading countries…" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const field = canvas.getByRole("combobox", { name: "Country" });
		/* Keyboard users must still reach the field while its options load. */
		await expect(field).not.toBeDisabled();
		await expect(field).toHaveAttribute("aria-disabled", "true");
		await expect(field).toHaveAttribute("aria-busy", "true");
	},
};

/** Not changeable and skipped by Tab, with the current choice still readable. */
export const Disabled: Story = {
	args: { disabled: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("combobox", { name: "Country" }),
		).toBeDisabled();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A native select, so Tab reaches it and the platform's own list keys apply. */
export const KeyboardReaches: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getByRole("combobox")).toHaveFocus();
	},
};
