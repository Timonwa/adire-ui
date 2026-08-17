import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { EmptyState } from "@/components/ui/blocks/empty-state";

const meta = {
	title: "Blocks/Feedback/EmptyState",
	component: EmptyState,
	args: {
		/* The component's own defaults, spelled out so the controls show them. */
		title: "Nothing to show yet",
		description: "Anything added will appear here.",
		size: "md",
		variant: "plain",
		live: "off",
	},
	argTypes: {
		title: { control: "text" },
		description: { control: "text" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		variant: {
			control: "inline-radio",
			options: ["plain", "outline", "dashed"],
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
			description: "Applies to the outline and dashed variants",
		},
		live: {
			control: "inline-radio",
			options: ["off", "polite", "assertive"],
			description: "Announcement behaviour when the panel appears",
		},
		headingLevel: { control: "select", options: [undefined, 2, 3, 4, 5, 6] },
		icon: { control: false, description: "Icon inside the badge, or false" },
		media: { control: false, description: "Replaces the badge entirely" },
		actions: { control: false },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What the component ships: an icon and wording, with nothing of your own. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Nothing to show yet")).toBeVisible();
		/* Plain text by default — no heading is added to the page outline. */
		await expect(canvas.queryByRole("heading")).toBeNull();
	},
};

/**
 * Name what is missing and match the icon to it — the shipped wording and inbox
 * can't know your domain. Any Lucide path works; the badge sets its tone and size.
 */
export const CustomMessageAndIcon: Story = {
	args: {
		title: "No matches",
		description: "Try a shorter search, or clear the filters.",
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d="m21 21-4.34-4.34" />
				<circle cx="11" cy="11" r="8" />
			</svg>
		),
	},
};

/** Give the reader the one action that fills the emptiness. */
export const WithAction: Story = {
	args: {
		actions: (
			<>
				<Button>Add item</Button>
				<Button variant="ghost" tone="neutral">
					Import
				</Button>
			</>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "Add item" }),
		).toBeVisible();
	},
};

export const WithoutBadge: Story = {
	args: { icon: false },
};

export const Outlined: Story = {
	args: { variant: "outline" },
};

/** A dashed box reads as a placeholder waiting to be filled. */
export const DashedBox: Story = {
	args: { variant: "dashed" },
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<div key={size} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">size={size}</p>
					<EmptyState {...args} size={size} variant="outline" />
				</div>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories that prove the assistive-technology and keyboard behaviour rather than
   show a variation of the component. They run as tests like any other story.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * `headingLevel` puts the title in the page outline — the list of headings a
 * screen-reader user jumps between. Set it when the panel *is* the page or the
 * section, with nothing else heading it: an empty inbox route, a whole dashboard
 * tile. Leave it off inside a section that already has a heading, or every empty
 * list in a dashboard adds another "Nothing to show yet" to that outline.
 */
export const TitleInThePageOutline: Story = {
	args: { headingLevel: 3 },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { level: 3, name: "Nothing to show yet" }),
		).toBeVisible();
	},
};

/**
 * Set `live` when the panel replaces content after a fetch — the reader needs to
 * hear that the search returned nothing, not sit in silence.
 */
export const AnnouncedWhenItReplacesContent: Story = {
	args: { live: "polite" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status")).toHaveTextContent(
			"Nothing to show yet",
		);
	},
};
