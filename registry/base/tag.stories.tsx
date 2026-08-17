import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Tag } from "@/components/ui/base/tag";

const meta = {
	title: "Base/Tag",
	component: Tag,
	args: {
		children: "design",
		variant: "soft",
		tone: "primary",
		size: "md",
		radius: "pill",
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["solid", "soft", "outline"],
			description: "How the tag is painted",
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
			description: "Which color family it speaks",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Height and text size",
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
			description: "Corner rounding",
		},
		onRemove: { description: "Passing it renders the remove button" },
		removeLabel: { control: "text", description: "Remove button name prefix" },
		children: { control: "text" },
	},
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const ALL_VARIANTS = ["solid", "soft", "outline"] as const;
const ALL_TONES = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info",
] as const;

/** The full variant × tone matrix. */
export const VariantsAndTones: Story = {
	parameters: { layout: "padded" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div
					key={variant}
					style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
				>
					{ALL_TONES.map((tone) => (
						<Tag {...args} key={tone} variant={variant} tone={tone}>
							{tone}
						</Tag>
					))}
				</div>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div
			style={{
				display: "flex",
				gap: "0.5rem",
				alignItems: "center",
				flexWrap: "wrap",
			}}
		>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Tag {...args} key={size} size={size}>
					{size}
				</Tag>
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
			{(
				[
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
				] as const
			).map((radius) => (
				<Tag {...args} key={radius} radius={radius}>
					{radius}
				</Tag>
			))}
		</div>
	),
};

/** Removable — the remove button's name includes the tag text. */
export const Removable: Story = {
	args: { onRemove: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove design" }),
		);
		await expect(args.onRemove).toHaveBeenCalledOnce();
	},
};

/** Leading icon or avatar. */
export const WithStartContent: Story = {
	args: {
		children: "Ada Lovelace",
		tone: "neutral",
		start: (
			<svg viewBox="0 0 24 24" fill="currentColor">
				<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.14 0-7.5 2.52-7.5 5.625 0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125 0-3.105-3.36-5.625-7.5-5.625Z" />
			</svg>
		),
	},
};

/** Long text truncates instead of breaking the layout. */
export const Truncated: Story = {
	args: {
		children: "a very long tag value that will not fit in its container",
	},
	render: (args) => (
		<div style={{ width: "12rem" }}>
			<Tag {...args} />
		</div>
	),
};

function FilterListDemo() {
	const [tags, setTags] = useState(["design", "engineering", "research"]);
	return (
		<div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
			{tags.map((tag) => (
				<Tag
					key={tag}
					onRemove={() => setTags((all) => all.filter((t) => t !== tag))}
				>
					{tag}
				</Tag>
			))}
			{tags.length === 0 && (
				<span style={{ color: "var(--color-muted)" }}>No filters</span>
			)}
		</div>
	);
}

/** The real use: applied filters, each removable. */
export const RemovingOneFromASet: Story = {
	render: () => <FilterListDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove engineering" }),
		);
		await expect(canvas.queryByText("engineering")).not.toBeInTheDocument();
		await expect(canvas.getByText("design")).toBeVisible();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The remove control is its own button, so a tag is dismissible without a mouse. */
export const KeyboardRemoves: Story = {
	args: { onRemove: fn(), children: "Design" },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		const remove = canvas.getByRole("button");
		await expect(remove).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(args.onRemove).toHaveBeenCalled();
	},
};
