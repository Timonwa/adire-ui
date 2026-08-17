import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Card } from "@/components/ui/blocks/card";
import { Badge } from "@/components/ui/base/badge";
import { Button } from "@/components/ui/base/button";

const meta = {
	title: "Blocks/Display/Card",
	component: Card,
	args: {
		variant: "solid",
		tone: "neutral",
		size: "md",
		radius: "lg",
		elevation: "none",
		children: "A plain card, holding whatever you put in it.",
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["solid", "soft", "outline"],
			description: "How the surface is painted",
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
			description: "Padding",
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
		elevation: {
			control: "select",
			options: ["none", "1", "2", "3", "4"],
			description: "Drop shadow from the elevation ramp",
		},
		href: { control: "text", description: "Makes the whole card one link" },
		children: { control: false },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** solid + neutral is the house panel — the default a bare `<Card>` gives you. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText(/A plain card/)).toBeVisible();
	},
};

/** `as` picks the element: `article` for standalone content, `li` inside a list. */
export const SemanticElement: Story = {
	args: { as: "article" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("article")).toBeVisible();
	},
};

/** One link for the whole card, so a title, image and metadata share one tab stop. */
export const AsLink: Story = {
	args: {
		href: "/posts/typography",
		children: (
			<>
				<h3 className="font-semibold">Type at small sizes</h3>
				<p className="mt-1 text-sm text-muted">
					What changes below 14px, and which of the usual rules stop applying.
				</p>
			</>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link");
		await expect(link).toHaveAttribute("href", "/posts/typography");
		/* Everything inside is one stop, not three. */
		await expect(canvas.getAllByRole("link")).toHaveLength(1);
	},
};

export const WithContent: Story = {
	args: {
		size: "lg",
		children: (
			<div className="flex flex-col gap-3">
				<div className="flex items-center justify-between gap-2">
					<h3 className="font-semibold">Weekly digest</h3>
					<Badge tone="success">Active</Badge>
				</div>
				<p className="text-sm text-muted">
					Sent every Friday to 1,204 subscribers. Next issue goes out in two
					days.
				</p>
				<div className="flex gap-2">
					<Button size="sm">Edit</Button>
					<Button size="sm" variant="ghost" tone="neutral">
						Preview
					</Button>
				</div>
			</div>
		),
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

/** The full variant × tone matrix. solid + neutral is the house panel. */
export const Matrix: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div
					key={variant}
					style={{
						display: "grid",
						gap: "0.75rem",
						gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
					}}
				>
					{ALL_TONES.map((tone) => (
						<Card {...args} key={tone} variant={variant} tone={tone}>
							{`${variant} · ${tone}`}
						</Card>
					))}
				</div>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Card {...args} key={size} size={size}>
					{`Size ${size}`}
				</Card>
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div
			style={{
				display: "grid",
				gap: "0.75rem",
				gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
			}}
		>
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
				<Card {...args} key={radius} radius={radius}>
					{radius}
				</Card>
			))}
		</div>
	),
};

/** The elevation ramp, on a flat outline card so the shadow is the only variable. */
export const Elevations: Story = {
	args: { variant: "outline" },
	render: (args) => (
		<div
			style={{
				display: "grid",
				gap: "1.5rem",
				gridTemplateColumns: "repeat(auto-fit, minmax(8rem, 1fr))",
			}}
		>
			{(["none", "1", "2", "3", "4"] as const).map((elevation) => (
				<Card {...args} key={elevation} elevation={elevation}>
					{elevation}
				</Card>
			))}
		</div>
	),
};
