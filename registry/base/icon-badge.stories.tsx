import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { IconBadge } from "@/components/ui/base/icon-badge";

/* Story-local icon — the component is icon-library-agnostic. */
function SparkIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
		</svg>
	);
}

const meta = {
	title: "Base/IconBadge",
	component: IconBadge,
	args: {
		variant: "soft",
		tone: "primary",
		size: "md",
		radius: "lg",
		children: <SparkIcon />,
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["solid", "soft", "outline"],
			description: "How the tile is painted",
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
			description: "Tile and icon size together",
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
		label: {
			control: "text",
			description: "Accessible name; omit when purely decorative",
		},
	},
} satisfies Meta<typeof IconBadge>;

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
export const Matrix: Story = {
	parameters: { layout: "padded" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div key={variant} style={{ display: "flex", gap: "0.75rem" }}>
					{ALL_TONES.map((tone) => (
						<IconBadge {...args} key={tone} variant={variant} tone={tone} />
					))}
				</div>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<IconBadge {...args} key={size} size={size} />
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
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
				<IconBadge {...args} key={radius} radius={radius} />
			))}
		</div>
	),
};

/** Decorative by default — invisible to screen readers unless labeled. */
export const Accessibility: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem" }}>
			<IconBadge {...args} />
			<IconBadge {...args} label="Fast setup" tone="success" />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* Only the labeled tile exists to assistive tech. */
		await expect(canvas.getAllByRole("img")).toHaveLength(1);
		await expect(canvas.getByRole("img", { name: "Fast setup" })).toBeVisible();
	},
};

/** The home use: a feature list where the tile leads each row. */
export const FeatureRow: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
			{[
				{
					tone: "primary" as const,
					title: "Themeable",
					body: "Four brands, one command.",
				},
				{
					tone: "success" as const,
					title: "Accessible",
					body: "A11y failures break the build.",
				},
				{
					tone: "info" as const,
					title: "Tested",
					body: "Every story runs in a real browser.",
				},
			].map(({ tone, title, body }) => (
				<div
					key={title}
					style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}
				>
					<IconBadge {...args} tone={tone} />
					<div>
						<strong>{title}</strong>
						<p style={{ margin: 0, color: "var(--color-muted)" }}>{body}</p>
					</div>
				</div>
			))}
		</div>
	),
};
