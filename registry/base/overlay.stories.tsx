import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Overlay } from "@/components/ui/base/overlay";

const meta = {
	title: "Base/Overlay",
	component: Overlay,
	args: {
		visible: true,
		blur: true,
		opacity: "medium",
	},
	argTypes: {
		visible: { control: "boolean", description: "Controls render" },
		blur: { control: "boolean", description: "Backdrop blur behind the scrim" },
		opacity: {
			control: "select",
			options: ["light", "medium", "dark"],
			description: "Scrim strength over the theme's --overlay color",
		},
	},
	parameters: { layout: "fullscreen" },
	/* Content behind the scrim, so blur and dim are visible. */
	render: (args) => (
		<div style={{ padding: "2rem", minHeight: "14rem" }}>
			<h3>Page content</h3>
			<p>This text sits behind the overlay to show the dim and blur.</p>
			<Overlay {...args} />
		</div>
	),
} satisfies Meta<typeof Overlay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** All three scrim strengths. */
export const Opacities: Story = {
	render: (args) => (
		<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
			{(["light", "medium", "dark"] as const).map((opacity) => (
				<div
					key={opacity}
					style={{ position: "relative", height: "10rem", overflow: "hidden" }}
				>
					<div style={{ padding: "1rem" }}>
						<strong>{opacity}</strong>
						<p>Content behind the scrim.</p>
					</div>
					{/* Contained for the demo — real overlays are viewport-fixed. */}
					<Overlay {...args} opacity={opacity} className="absolute" />
				</div>
			))}
		</div>
	),
};

function DismissDemo() {
	const [open, setOpen] = useState(true);
	return (
		<div style={{ padding: "2rem", minHeight: "14rem" }}>
			<button
				type="button"
				onClick={() => setOpen(true)}
				className="border rounded px-3 py-1"
			>
				Show overlay
			</button>
			<Overlay
				visible={open}
				onClick={() => setOpen(false)}
				data-testid="scrim"
			/>
		</div>
	);
}

/** Click-to-dismiss — the standard pairing with modals and drawers. */
export const ClickToDismiss: Story = {
	render: () => <DismissDemo />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByTestId("scrim"));
		await expect(canvas.queryByTestId("scrim")).not.toBeInTheDocument();
	},
};

/** visible=false renders nothing at all. */
export const Hidden: Story = {
	args: { visible: false },
	play: async ({ canvasElement }) => {
		await expect(
			canvasElement.querySelector('[role="presentation"]'),
		).toBeNull();
	},
};
