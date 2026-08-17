import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CtaBanner } from "@/components/ui/blocks/cta-banner";
import { Button } from "@/components/ui/base/button";

const ACTIONS = (
	<>
		<Button size="sm">Start a project</Button>
		<Button size="sm" variant="ghost" tone="neutral">
			See pricing
		</Button>
	</>
);

const meta = {
	title: "Blocks/Display/CtaBanner",
	component: CtaBanner,
	args: {
		title: "Ready to dye your own cloth?",
		description:
			"Book a workshop and leave with two pieces you made from scratch.",
		actions: ACTIONS,
		headingLevel: 2,
		align: "start",
		gradient: false,
		variant: "soft",
		tone: "primary",
		size: "md",
		radius: "lg",
		elevation: "none",
	},
	argTypes: {
		title: { control: "text" },
		description: { control: "text" },
		actions: { control: false },
		media: { control: false },
		headingLevel: {
			control: "select",
			options: [2, 3, 4, 5, 6],
			description: "Match the page outline",
		},
		align: {
			control: "inline-radio",
			options: ["start", "center"],
			description: "Actions beside the text, or stacked and centred",
		},
		gradient: {
			control: "boolean",
			description: "Slow ambient glow behind it",
		},
		variant: { control: "select", options: ["solid", "soft", "outline"] },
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
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Padding and text scale",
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
		elevation: { control: "select", options: ["none", "1", "2", "3", "4"] },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof CtaBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A section with a real heading, so it appears in the page outline. */
		await expect(
			canvas.getByRole("heading", {
				level: 2,
				name: "Ready to dye your own cloth?",
			}),
		).toBeVisible();
		await expect(canvas.getAllByRole("button")).toHaveLength(2);
	},
};

export const Centered: Story = {
	args: { align: "center" },
};

/** The ambient glow is decoration — it sits behind the content, never over it. */
export const WithGradient: Story = {
	args: { gradient: true, tone: "primary", variant: "soft", size: "xl" },
};

export const Solid: Story = {
	args: {
		variant: "solid",
		tone: "primary",
		actions: (
			<Button size="sm" variant="solid" tone="neutral">
				Start a project
			</Button>
		),
	},
};

export const WithoutDescription: Story = {
	args: { description: undefined },
};

export const WithMedia: Story = {
	args: {
		size: "lg",
		media: (
			<svg
				viewBox="0 0 96 96"
				aria-hidden="true"
				className="size-20"
				fill="none"
				stroke="currentColor"
				strokeWidth="3"
			>
				<circle cx="48" cy="48" r="30" opacity="0.5" />
				<circle cx="48" cy="48" r="16" />
				<path d="M48 6v12M48 78v12M6 48h12M78 48h12" opacity="0.5" />
			</svg>
		),
	},
};

const ALL_TONES = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info",
] as const;

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{ALL_TONES.map((tone) => (
				<CtaBanner {...args} key={tone} tone={tone} title={`${tone} banner`} />
			))}
		</div>
	),
};

export const Variants: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["solid", "soft", "outline"] as const).map((variant) => (
				<CtaBanner
					{...args}
					key={variant}
					variant={variant}
					title={`${variant} banner`}
				/>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<CtaBanner {...args} key={size} size={size} title={`Size ${size}`} />
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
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
				<CtaBanner
					{...args}
					key={radius}
					radius={radius}
					title={`Radius ${radius}`}
					description={undefined}
				/>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories that prove the assistive-technology and keyboard behaviour rather than
   show a variation of the component. They run as tests like any other story.
   ────────────────────────────────────────────────────────────────────────── */

/** The heading level follows the page, not the component. */
export const HeadingLevel: Story = {
	args: { headingLevel: 3 },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
	},
};
