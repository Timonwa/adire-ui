import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { LoadingState } from "@/components/ui/blocks/loading-state";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/components/ui/blocks/state-shared";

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
			options: [...SIZES],
		},
		variant: {
			control: "inline-radio",
			options: [...STATE_VARIANTS],
		},
		radius: {
			control: "select",
			options: [...RADIUS_STEPS],
			description: "Applies to the outline and dashed variants",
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

/** A bordered box, so the waiting region holds the shape of what is coming. */
export const Outlined: Story = {
	args: { variant: "outline" },
};

/**
 * Spinner and text together; the spinner sits two steps up its own ladder so it
 * carries the same weight as the other states' badges.
 */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{SIZES.map((size) => (
				<div key={size} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">size={size}</p>
					<LoadingState {...args} size={size} variant="outline" />
				</div>
			))}
		</div>
	),
};

/** Rounding of the box, so a panel matches the card or table it stands in for. */
export const Radii: Story = {
	render: (args) => (
		<div
			style={{
				display: "grid",
				gap: "1rem",
				gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
			}}
		>
			{RADIUS_STEPS.map((radius) => (
				<LoadingState
					{...args}
					key={radius}
					radius={radius}
					variant="outline"
					label={`radius=${radius}`}
				/>
			))}
		</div>
	),
};
