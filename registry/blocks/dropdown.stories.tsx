import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Select } from "@/components/ui/base/select";
import { Dropdown, type DropdownItem } from "@/components/ui/blocks/dropdown";

const SORTS: DropdownItem[] = [
	{ value: "newest", label: "Newest first" },
	{ value: "oldest", label: "Oldest first" },
	{ value: "total", label: "Highest total" },
	{ value: "customer", label: "Customer A–Z" },
];

const meta = {
	title: "Blocks/Forms/Dropdown",
	component: Dropdown,
	args: {
		items: SORTS,
		label: "Sort by",
		value: "newest",
		size: "md",
		radius: "md",
		align: "start",
		onChange: fn(),
	},
	argTypes: {
		items: { control: false },
		value: {
			control: false,
			description: "Selected value; unset shows the placeholder",
		},
		onChange: { control: false },
		label: {
			control: "text",
			description: "Visible label, or pass aria-label instead",
		},
		placeholder: { control: "text" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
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
		},
		align: { control: "inline-radio", options: ["start", "end"] },
		maxHeight: { control: "text" },
		matchTriggerWidth: { control: "boolean" },
		disabled: { control: "boolean" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox", { name: "Sort by" });
		await expect(trigger).toHaveTextContent("Newest first");
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
	},
};

/** Nothing selected yet: the placeholder stands in, and reads as muted. */
export const Placeholder: Story = {
	args: { value: undefined, placeholder: "Choose an order…" },
};

/** Selecting reports the value and closes — the component stores nothing. */
export const Choosing: Story = {
	render: function Render(args) {
		const [value, setValue] = useState("newest");
		return (
			<div style={{ display: "grid", gap: "0.75rem" }}>
				<Dropdown
					{...args}
					value={value}
					onChange={(next) => {
						setValue(next);
						args.onChange(next);
					}}
				/>
				<p className="text-muted text-sm">{`Sorting by ${value}`}</p>
			</div>
		);
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("combobox"));
		await userEvent.click(
			canvas.getByRole("option", { name: "Highest total" }),
		);
		await expect(args.onChange).toHaveBeenCalledWith("total");
		await expect(canvas.getByText("Sorting by total")).toBeVisible();
	},
};

/** The selected option is ticked and marked `aria-selected`, not colour alone. */
export const SelectedIsMarked: Story = {
	args: { value: "total" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("combobox"));
		const option = canvas.getByRole("option", { name: "Highest total" });
		await expect(option).toHaveAttribute("aria-selected", "true");
	},
};

/** Descriptions and icons ride along when a label alone is too thin. */
export const WithDescriptions: Story = {
	args: {
		label: "Visibility",
		value: "team",
		items: [
			{ value: "private", label: "Private", description: "Only you" },
			{
				value: "team",
				label: "Team",
				description: "Everyone in the workspace",
			},
			{ value: "public", label: "Public", description: "Anyone with the link" },
		],
	},
};

/** A disabled option is announced as disabled and refuses selection. */
export const WithDisabledOption: Story = {
	args: {
		items: [
			...SORTS.slice(0, 2),
			{ value: "total", label: "Highest total", disabled: true },
		],
		onChange: fn(),
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("combobox"));
		const disabled = canvas.getByRole("option", { name: "Highest total" });
		await expect(disabled).toHaveAttribute("aria-disabled", "true");
		await userEvent.click(disabled);
		await expect(args.onChange).not.toHaveBeenCalled();
	},
};

/** Named by `aria-label` where the surrounding text already says what it is. */
export const NamedByAriaLabel: Story = {
	args: { label: undefined, "aria-label": "Rows per page" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("combobox", { name: "Rows per page" }),
		).toBeVisible();
	},
};

/** Matched to the trigger's width, for a dropdown standing in for a form field. */
export const MatchingTriggerWidth: Story = {
	args: { matchTriggerWidth: true },
};

export const AlignedToTheEnd: Story = {
	args: { align: "end" },
};

export const Disabled: Story = {
	args: { disabled: true },
};

/** A long list scrolls inside the panel rather than running off the screen. */
export const LongList: Story = {
	args: {
		label: "Timezone",
		value: "utc-1",
		maxHeight: "12rem",
		items: Array.from({ length: 24 }, (_, index) => ({
			value: `utc-${index}`,
			label: `UTC+${index}`,
		})),
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Dropdown {...args} key={size} size={size} label={`Size ${size}`} />
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
			{(["none", "sm", "md", "lg", "pill"] as const).map((radius) => (
				<Dropdown
					{...args}
					key={radius}
					radius={radius}
					label={`Radius ${radius}`}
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

/**
 * The select-only combobox pattern: focus never leaves the trigger, which points at
 * the active option through `aria-activedescendant`. Nothing has to move focus into
 * the panel, so nothing has to put it back.
 */
export const KeyboardOpensAndMoves: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();

		await userEvent.keyboard("{ArrowDown}");
		await expect(trigger).toHaveAttribute("aria-expanded", "true");
		/* Opens on the selected option, not at the top of the list. */
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Newest first" }).id,
		);

		await userEvent.keyboard("{ArrowDown}");
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Oldest first" }).id,
		);
		/* Focus stayed put the whole time. */
		await expect(trigger).toHaveFocus();
	},
};

/** Home and End jump to the ends of the list. */
export const KeyboardJumpsToEnds: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();
		await userEvent.keyboard("{ArrowDown}{End}");
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Customer A–Z" }).id,
		);
		await userEvent.keyboard("{Home}");
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Newest first" }).id,
		);
	},
};

/** Enter chooses the active option; so does Space. */
export const KeyboardChooses: Story = {
	args: { onChange: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();
		await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
		await expect(args.onChange).toHaveBeenCalledWith("oldest");
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
	},
};

/** Escape closes without choosing, and focus is still on the trigger. */
export const KeyboardEscapeCloses: Story = {
	args: { onChange: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();
		await userEvent.keyboard("{ArrowDown}{ArrowDown}{Escape}");
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
		await expect(trigger).toHaveFocus();
		await expect(args.onChange).not.toHaveBeenCalled();
	},
};

/** Typing jumps to a label, the way a native select does. */
export const KeyboardTypeaheadJumps: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();
		await userEvent.keyboard("{ArrowDown}");
		await userEvent.keyboard("cu");
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Customer A–Z" }).id,
		);
	},
};

/** A disabled option is stepped over, never landed on. */
export const KeyboardSkipsDisabled: Story = {
	args: {
		items: [
			{ value: "newest", label: "Newest first" },
			{ value: "oldest", label: "Oldest first", disabled: true },
			{ value: "total", label: "Highest total" },
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("combobox");
		trigger.focus();
		await userEvent.keyboard("{ArrowDown}{ArrowDown}");
		await expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			canvas.getByRole("option", { name: "Highest total" }).id,
		);
	},
};

/**
 * Beside a native Select at the same size: same height, same border, same surface,
 * same label treatment, same chevron. A dropdown that does not line up with the
 * form controls next to it is worse than the native one it replaces.
 */
export const MatchesTheNativeSelect: Story = {
	render: (args) => (
		<div style={{ display: "flex", alignItems: "flex-end", gap: "1rem" }}>
			<Dropdown {...args} label="Custom dropdown" />
			<Select label="Native select" size={args.size}>
				<option>Newest first</option>
				<option>Oldest first</option>
			</Select>
		</div>
	),
};
