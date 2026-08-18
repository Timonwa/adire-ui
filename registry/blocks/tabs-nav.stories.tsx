import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TabsNav, type TabsNavItem } from "@/components/ui/blocks/tabs-nav";

const ITEMS: TabsNavItem[] = [
	{ value: "overview", label: "Overview", href: "/projects/1" },
	{ value: "files", label: "Files", href: "/projects/1/files" },
	{ value: "members", label: "Members", href: "/projects/1/members" },
	{ value: "settings", label: "Settings", href: "/projects/1/settings" },
];

const meta = {
	title: "Blocks/Navigation/TabsNav",
	component: TabsNav,
	args: {
		items: ITEMS,
		label: "Project sections",
		current: "files",
		tone: "primary",
		size: "md",
		orientation: "horizontal",
		fullWidth: false,
	},
	argTypes: {
		items: { control: "object" },
		label: { control: "text", description: "Accessible name for the landmark" },
		current: { control: "text", description: "value of the open route" },
		linkAs: { control: false, description: "Router link component" },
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
			description: "Color of the current tab and its indicator",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		orientation: {
			control: "inline-radio",
			options: ["horizontal", "vertical"],
		},
		fullWidth: { control: "boolean" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof TabsNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Links in a nav landmark, not the ARIA tabs pattern — selecting one changes the
 * route, so there is no panel for role="tab" to promise.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const nav = canvas.getByRole("navigation", { name: "Project sections" });
		await expect(within(nav).getAllByRole("link")).toHaveLength(4);
		await expect(canvas.queryByRole("tablist")).toBeNull();
		await expect(canvas.queryAllByRole("tab")).toHaveLength(0);
		await expect(canvas.getByRole("link", { name: "Files" })).toHaveAttribute(
			"aria-current",
			"page",
		);
	},
};

/** A disabled entry is not a link at all — nothing to focus or activate. */
export const WithDisabledItem: Story = {
	args: {
		items: [...ITEMS.slice(0, 3), { ...ITEMS[3], disabled: true }],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getAllByRole("link")).toHaveLength(3);
		/* getAllByText: TabLabel renders a hidden ghost copy to reserve the bold
		   width, so the label appears twice in the DOM but once to a screen reader. */
		const disabled = canvas
			.getAllByText("Settings")[0]
			.closest('[aria-disabled="true"]');
		await expect(disabled).toBeTruthy();
	},
};

export const Vertical: Story = {
	args: { orientation: "vertical" },
};

export const FullWidth: Story = {
	args: { fullWidth: true },
};

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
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
				<TabsNav {...args} key={tone} tone={tone} label={`${tone} nav`} />
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<TabsNav {...args} key={size} size={size} label={`${size} nav`} />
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

/** Only the open route is marked; every other tab is an ordinary link. */
export const CurrentIsMarkedOnce: Story = {
	args: { current: "settings" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const marked = canvas
			.getAllByRole("link")
			.filter((link) => link.getAttribute("aria-current") === "page");
		await expect(marked).toHaveLength(1);
		await expect(marked[0]).toHaveAccessibleName("Settings");
	},
};

/**
 * Links, not tabs: each takes its own tab stop and Enter follows it. Arrow keys do
 * nothing, since they belong to a tablist — use `tabs` for panels on one page, and
 * this for navigation between routes.
 */
export const KeyboardWalksTheLinks: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const links = canvas.getAllByRole("link");
		await userEvent.tab();
		await expect(links[0]).toHaveFocus();
		await userEvent.tab();
		await expect(links[1]).toHaveFocus();
	},
};
