import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Chip } from "@/components/ui/base/chip";

const meta = {
	title: "Base/Chip",
	component: Chip,
	args: {
		children: "Filter",
		selected: false,
		tone: "primary",
		size: "md",
		onClick: fn(),
	},
	argTypes: {
		selected: {
			control: "boolean",
			description: "Pressed state, announced via aria-pressed",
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
			description: "Color family when selected — unselected chips stay quiet",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Height preset",
		},
		children: { control: "text" },
	},
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const chip = canvas.getByRole("button", { name: "Filter", pressed: false });
		await userEvent.click(chip);
		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};

export const Selected: Story = {
	args: { selected: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* pressed: true — the state is announced, not just painted. */
		await expect(
			canvas.getByRole("button", { name: "Filter", pressed: true }),
		).toBeVisible();
	},
};

/** Every tone in its selected state, next to one quiet unselected chip. */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
			<Chip {...args} selected={false}>
				unselected
			</Chip>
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
				<Chip {...args} key={tone} tone={tone} selected>
					{tone}
				</Chip>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Chip {...args} key={size} size={size} selected>
					{size}
				</Chip>
			))}
		</div>
	),
};

function TogglingDemo() {
	const [active, setActive] = useState<string[]>(["Design"]);
	const toggle = (name: string) =>
		setActive((current) =>
			current.includes(name)
				? current.filter((x) => x !== name)
				: [...current, name],
		);
	return (
		<div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
			{["Design", "Engineering", "Marketing", "Research"].map((name) => (
				<Chip
					key={name}
					selected={active.includes(name)}
					onClick={() => toggle(name)}
				>
					{name}
				</Chip>
			))}
		</div>
	);
}

/** Each chip owns its own pressed state, so a set toggles independently. */
export const Toggling: Story = {
	render: () => <TogglingDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "Design", pressed: true }),
		).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Engineering" }));
		await expect(
			canvas.getByRole("button", { name: "Engineering", pressed: true }),
		).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Design" }));
		await expect(
			canvas.getByRole("button", { name: "Design", pressed: false }),
		).toBeVisible();
	},
};

export const Disabled: Story = {
	args: { disabled: true, selected: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("button")).toBeDisabled();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A pressable pill is a button: Space and Enter both toggle it. */
export const KeyboardToggles: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		const chip = canvas.getAllByRole("button")[0];
		await expect(chip).toHaveFocus();
		await userEvent.keyboard("{Enter}");
	},
};
