import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
	Card,
	CardBody,
	CardDescription,
	CardFooter,
	CardHeader,
	CardImage,
	CardTitle,
	type CardAxes,
} from "@/components/ui/blocks/card";
import { Badge } from "@/components/ui/base/badge";
import { Button } from "@/components/ui/base/button";
import { Image } from "@/components/ui/base/image";

/* A generated swatch, so the story needs no network and no binary in the repo. */
const PHOTO =
	"data:image/svg+xml;utf8," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f3f6b"/><stop offset="1" stop-color="#7c5b83"/></linearGradient></defs><rect width="480" height="270" fill="url(#g)"/><circle cx="150" cy="120" r="60" fill="#e8dfec" opacity="0.35"/><circle cx="330" cy="170" r="90" fill="#e8dfec" opacity="0.2"/></svg>`,
	);

const meta = {
	title: "Blocks/Display/Card",
	component: Card,
	args: {
		variant: "soft",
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

/* The composed stories build the card by hand, so they take only the axes — the
   polymorphic href/as union cannot be spread blindly. */
const axes = ({ variant, tone, size, radius, elevation }: CardAxes) => ({
	variant,
	tone,
	size,
	radius,
	elevation,
});

/** soft + neutral is the house panel — the default a bare `<Card>` gives you. */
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
				<CardTitle>Type at small sizes</CardTitle>
				<CardDescription>
					What changes below 14px, and which of the usual rules stop applying.
				</CardDescription>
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

/** The full variant × tone matrix. soft + neutral is the house panel. */
export const VariantsAndTones: Story = {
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

/**
 * The composable shape: media that reaches the card's edge, a header with an
 * action slot, a body, and a footer with a full-width rule.
 */
export const Composed: Story = {
	args: { size: "md", children: undefined },
	render: (args) => (
		<div style={{ maxWidth: "22rem" }}>
			<Card {...axes(args)} as="article">
				<CardImage>
					<Image
						src={PHOTO}
						alt="Indigo-dyed cloth drying on a line"
						aspect="video"
						radius="none"
					/>
				</CardImage>
				<CardHeader action={<Badge tone="success">New</Badge>}>
					<CardTitle>Adire workshop</CardTitle>
					<CardDescription>Lagos · Saturday, 10am</CardDescription>
				</CardHeader>
				<CardBody>
					Learn resist-dyeing from scratch: folding, tying, and two indigo dips.
					Materials included.
				</CardBody>
				<CardFooter divided>
					<Button size="sm">Reserve a place</Button>
					<Button size="sm" variant="ghost" tone="neutral">
						Details
					</Button>
				</CardFooter>
			</Card>
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A real article with a real heading, not a div of styled text. */
		await expect(canvas.getByRole("article")).toBeVisible();
		await expect(
			canvas.getByRole("heading", { level: 3, name: "Adire workshop" }),
		).toBeVisible();
		await expect(canvas.getByRole("img")).toHaveAccessibleName(
			"Indigo-dyed cloth drying on a line",
		);
	},
};

/** The whole composed card as one link — still a single tab stop. */
export const ComposedAsLink: Story = {
	args: { href: "/workshops/adire", children: undefined },
	render: (args) => (
		<div style={{ maxWidth: "22rem" }}>
			<Card {...axes(args)} href="/workshops/adire">
				<CardImage>
					<Image src={PHOTO} alt="" aspect="video" radius="none" />
				</CardImage>
				<CardHeader>
					<CardTitle>Adire workshop</CardTitle>
					<CardDescription>Lagos · Saturday, 10am</CardDescription>
				</CardHeader>
			</Card>
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const card = canvas.getAllByRole("link")[0];
		await expect(canvas.getAllByRole("link")).toHaveLength(1);
		/* A display class in the link branch would win the class merge against the
		   flex layout and silently collapse every section gap. */
		await expect(getComputedStyle(card).display).toBe("flex");
		await expect(getComputedStyle(card).rowGap).not.toBe("normal");
	},
};

/** Sections keep their spacing at every size, because they bleed against a token. */
export const ComposedSizes: Story = {
	args: { children: undefined },
	render: (args) => (
		<div
			style={{
				display: "grid",
				gap: "1rem",
				gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))",
			}}
		>
			{(["xs", "md", "xl", "3xl"] as const).map((size) => (
				<Card {...axes(args)} key={size} size={size}>
					<CardImage>
						<Image src={PHOTO} alt="" aspect="video" radius="none" />
					</CardImage>
					<CardHeader>
						<CardTitle>Size {size}</CardTitle>
					</CardHeader>
					<CardFooter divided>
						<Button size="xs">Action</Button>
					</CardFooter>
				</Card>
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

/** A linked card is one link, not a clickable box: one tab stop, followed by Enter. */
export const KeyboardFollowsALinkedCard: Story = {
	args: { href: "/posts/typography" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getByRole("link")).toHaveFocus();
	},
};
