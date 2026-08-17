import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
	Accordion,
	AccordionItem,
	type AccordionEntry,
	type AccordionProps,
} from "@/components/ui/blocks/accordion";

const ITEMS: AccordionEntry[] = [
	{
		id: "shipping",
		title: "How long does delivery take?",
		content:
			"Orders leave the warehouse within one working day. Delivery is two to five days depending on the destination.",
	},
	{
		id: "returns",
		title: "Can I return an order?",
		content:
			"Anything unopened can go back within thirty days for a full refund. We pay the return postage.",
	},
	{
		id: "support",
		title: "How do I reach support?",
		content: "Reply to your order email and a person will answer, not a bot.",
	},
];

const meta = {
	title: "Blocks/Disclosure/Accordion",
	component: Accordion,
	args: {
		items: ITEMS,
		variant: "soft",
		tone: "primary",
		size: "md",
		radius: "lg",
		headingLevel: 3,
	},
	argTypes: {
		items: { control: "object", description: "Panels, in display order" },
		variant: {
			control: "select",
			options: ["solid", "soft", "outline"],
			description: "How each panel is painted",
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
		headingLevel: {
			control: "select",
			options: [2, 3, 4, 5, 6],
			description: "Heading rank inside each summary — match the page outline",
		},
		exclusive: {
			control: "text",
			description: "Group name that limits the accordion to one open panel",
		},
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/* The composition stories render AccordionItem directly, which takes details
   attributes rather than the wrapper's div ones — so pass the shared axes only. */
const axes = ({
	variant,
	tone,
	size,
	radius,
	headingLevel,
}: AccordionProps) => ({
	variant,
	tone,
	size,
	radius,
	headingLevel,
});

/* The title's text node belongs to the heading, so match that and walk up to the
   summary — the element a user actually clicks. */
const summaryOf = (canvas: ReturnType<typeof within>, title: string) => {
	const summary = canvas.getByText(title).closest("summary");
	if (!summary) throw new Error(`No summary found for "${title}"`);
	return summary;
};

const panelOf = (canvas: ReturnType<typeof within>, title: string) =>
	summaryOf(canvas, title).closest("details");

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const panel = panelOf(canvas, "Can I return an order?");
		await expect(panel).not.toHaveAttribute("open");
		await userEvent.click(summaryOf(canvas, "Can I return an order?"));
		await expect(panel).toHaveAttribute("open");
		await userEvent.click(summaryOf(canvas, "Can I return an order?"));
		await expect(panel).not.toHaveAttribute("open");
	},
};

/** Each summary carries a real heading, so the panels appear in a screen reader's heading list. */
export const HeadingSemantics: Story = {
	args: { headingLevel: 4 },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", {
				level: 4,
				name: "How do I reach support?",
			}),
		).toBeVisible();
	},
};

/** One panel at a time — the browser closes the previous one, with no JavaScript. */
export const Exclusive: Story = {
	args: { exclusive: "faq" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const first = panelOf(canvas, "How long does delivery take?");
		const second = panelOf(canvas, "Can I return an order?");
		await userEvent.click(summaryOf(canvas, "How long does delivery take?"));
		await expect(first).toHaveAttribute("open");
		await userEvent.click(summaryOf(canvas, "Can I return an order?"));
		await expect(second).toHaveAttribute("open");
		await expect(first).not.toHaveAttribute("open");
	},
};

export const DefaultOpen: Story = {
	args: {
		items: ITEMS.map((item, index) => ({ ...item, defaultOpen: index === 0 })),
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

/** The full variant × tone matrix, every panel open so the surfaces are comparable. */
export const VariantsAndTones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div key={variant} style={{ display: "grid", gap: "0.5rem" }}>
					{ALL_TONES.map((tone) => (
						<AccordionItem
							{...axes(args)}
							key={tone}
							variant={variant}
							tone={tone}
							defaultOpen
							title={`${variant} · ${tone}`}
						>
							Panel content in the {tone} tone.
						</AccordionItem>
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
				<AccordionItem
					{...axes(args)}
					key={size}
					size={size}
					title={`Size ${size}`}
				>
					Content at the {size} step.
				</AccordionItem>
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
				<AccordionItem
					{...axes(args)}
					key={radius}
					radius={radius}
					title={`Radius ${radius}`}
				>
					Content with {radius} corners.
				</AccordionItem>
			))}
		</div>
	),
};

/** Compose by hand when a panel needs its own markup rather than a content string. */
export const ManualComposition: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.5rem" }}>
			<AccordionItem {...axes(args)} title="Payment methods" defaultOpen>
				<ul style={{ margin: 0, paddingInlineStart: "1.25rem" }}>
					<li>Card</li>
					<li>Bank transfer</li>
					<li>Apple Pay</li>
				</ul>
			</AccordionItem>
			<AccordionItem {...axes(args)} title="Invoices" tone="neutral">
				Download any invoice from the billing page.
			</AccordionItem>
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
 * Reachable by keyboard with no tabindex of our own — `<summary>` is already in
 * the tab order, and Enter/Space activation is the element's native behaviour.
 * That last part can't be asserted here: synthetic key events are untrusted, and
 * browsers only run native activation for trusted ones. Default covers the
 * equivalent toggle via click.
 */
export const KeyboardFocus: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const summary = summaryOf(canvas, "How long does delivery take?");
		summary.focus();
		await expect(summary).toHaveFocus();
		await expect(summary).not.toHaveAttribute("tabindex");
	},
};
