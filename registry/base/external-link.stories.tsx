import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ExternalLink } from "@/components/ui/base/external-link";

const meta = {
	title: "Base/ExternalLink",
	component: ExternalLink,
	args: {
		href: "https://example.com",
		children: "Visit the docs",
		showIcon: false,
		announceNewTab: true,
	},
	argTypes: {
		href: { control: "text" },
		children: { control: "text" },
		showIcon: {
			control: "boolean",
			description: "Trailing ↗ arrow marking it external",
		},
		announceNewTab: {
			control: "boolean",
			description: "Screen-reader '(opens in new tab)' suffix",
		},
	},
} satisfies Meta<typeof ExternalLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* The accessible name includes the new-tab note; the visible text doesn't. */
		const link = canvas.getByRole("link", {
			name: "Visit the docs (opens in new tab)",
		});
		await expect(link).toHaveAttribute("target", "_blank");
		await expect(link).toHaveAttribute("rel", "noopener noreferrer");
	},
};

export const WithIcon: Story = {
	args: { showIcon: true },
};

/** Inside a sentence — inherits surrounding text size, underlines on hover. */
export const Inline: Story = {
	render: (args) => (
		<p style={{ maxWidth: "40ch" }}>
			The full changelog lives on{" "}
			<ExternalLink {...args}>the releases page</ExternalLink> alongside
			migration notes for every version.
		</p>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A real anchor, so Tab reaches it and Enter follows it. */
export const KeyboardReaches: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getAllByRole("link")[0]).toHaveFocus();
	},
};
