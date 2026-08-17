import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Badge } from "@/components/ui/base/badge";

const meta = {
	title: "Base/Badge",
	component: Badge,
	args: {
		children: "Badge",
		variant: "soft",
		tone: "primary",
		size: "md",
		radius: "pill",
		dot: false,
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["solid", "soft", "outline"],
			description: "How the badge is painted",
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
			description: "Padding and text size",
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
		dot: {
			control: "boolean",
			description: "Leading status dot in the tone's color",
		},
		children: { control: "text" },
	},
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Badge")).toBeVisible();
	},
};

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
						<Badge {...args} key={tone} variant={variant} tone={tone}>
							{`${variant} ${tone}`}
						</Badge>
					))}
				</div>
			))}
		</div>
	),
};

/** Status dots — the classic live/pending/failed row. */
export const WithDot: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.5rem" }}>
			<Badge {...args} dot tone="success">
				Live
			</Badge>
			<Badge {...args} dot tone="warning">
				Pending
			</Badge>
			<Badge {...args} dot tone="danger">
				Failed
			</Badge>
			<Badge {...args} dot tone="neutral">
				Archived
			</Badge>
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Badge {...args} key={size} size={size}>
					{size}
				</Badge>
			))}
		</div>
	),
};

/** Every corner the radius axis can take. */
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
				<Badge {...args} key={radius} radius={radius}>
					{radius}
				</Badge>
			))}
		</div>
	),
};

/** Counts — the notification-number use. */
export const Count: Story = {
	args: { children: "3", tone: "danger", variant: "solid", size: "sm" },
};
