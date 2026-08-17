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
   Stories that prove the assistive-technology and keyboard behaviour rather than
   show a variation of the component. They run as tests like any other story.
   ────────────────────────────────────────────────────────────────────────── */

/** A real anchor, so Tab reaches it and Enter follows it. */
export const KeyboardReaches: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getAllByRole("link")[0]).toHaveFocus();
	},
};
