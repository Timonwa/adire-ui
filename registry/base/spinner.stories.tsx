import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Spinner } from "@/components/ui/base/spinner";

const meta = {
	title: "Base/Spinner",
	component: Spinner,
	args: {
		tone: "primary",
		size: "md",
	},
	argTypes: {
		tone: {
			control: "select",
			options: [
				"auto",
				"primary",
				"secondary",
				"neutral",
				"success",
				"warning",
				"danger",
				"info",
			],
			description:
				"current inherits the surrounding text color (embedding default)",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		label: {
			control: "text",
			description: "Announce the wait (role=status); omit when embedded",
		},
	},
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Standalone with a label — announced as a status region. */
export const Labeled: Story = {
	args: { label: "Loading results" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A live region announces its CONTENT, not a name — the sr-only text is
		   what assistive tech reads when the spinner appears. */
		await expect(canvas.getByRole("status")).toHaveTextContent(
			"Loading results",
		);
	},
};

/** Every tone, plus current inheriting from a colored parent. */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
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
				<Spinner {...args} key={tone} tone={tone} />
			))}
			<span style={{ color: "var(--color-accent-strong)" }}>
				<Spinner {...args} tone="auto" />
			</span>
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Spinner {...args} key={size} size={size} />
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

/** Unlabeled — decorative, invisible to assistive tech (the embedded case). */
export const Decorative: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
	},
};
