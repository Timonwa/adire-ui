import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { LoadingState } from "@/components/ui/blocks/loading-state";

const meta = {
	title: "Blocks/Feedback/LoadingState",
	component: LoadingState,
	args: {
		/* The component's own default, spelled out so the control shows it. */
		label: "Loading…",
		labelHidden: false,
		delay: 0,
		size: "md",
		variant: "plain",
	},
	argTypes: {
		label: { control: "text" },
		labelHidden: { control: "boolean" },
		delay: {
			control: "number",
			description: "Milliseconds before the panel appears at all",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		variant: {
			control: "inline-radio",
			options: ["plain", "outline", "dashed"],
		},
		actions: {
			control: false,
			description: "A cancel button, if the wait is long",
		},
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof LoadingState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What the component ships: a spinner and wording, with nothing of your own. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* A live region, so the wait is announced and not just drawn. */
		await expect(canvas.getByRole("status")).toHaveTextContent("Loading…");
	},
};

/** Say what is loading — "Loading" alone tells the reader nothing. */
export const CustomMessage: Story = {
	args: { label: "Loading orders…" },
};

/**
 * With a delay, nothing renders until it elapses — a fetch that resolves in 80ms
 * never flashes a spinner at the reader.
 */
export const AppearsOnlyAfterTheDelay: Story = {
	args: { delay: 400 },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.queryByRole("status")).toBeNull();
		await waitFor(() => expect(canvas.getByRole("status")).toBeVisible(), {
			timeout: 2000,
		});
	},
};

export const Outlined: Story = {
	args: { variant: "outline" },
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<div key={size} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">size={size}</p>
					<LoadingState {...args} size={size} variant="outline" />
				</div>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories that prove the assistive-technology and keyboard behaviour rather than
   show a variation of the component. They run as tests like any other story.
   ────────────────────────────────────────────────────────────────────────── */

/** The label is still announced when it isn't shown. */
export const LabelHidden: Story = {
	args: { labelHidden: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status")).toHaveTextContent("Loading…");
		/* sr-only, so it reaches a screen reader without taking space on screen. */
		await expect(canvas.getByText("Loading…")).toHaveClass("sr-only");
	},
};
