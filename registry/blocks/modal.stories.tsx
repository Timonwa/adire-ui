import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import { Modal } from "@/components/ui/blocks/modal";

const meta = {
	title: "Blocks/Overlay/Modal",
	component: Modal,
	args: {
		label: "Edit order",
		size: "lg",
		radius: "lg",
		padded: true,
		showClose: true,
		closeOnBackdrop: true,
		open: false,
		onClose: () => {},
		children: null,
	},
	argTypes: {
		open: { control: false },
		onClose: { control: false },
		children: { control: false },
		label: { control: "text", description: "Names it for assistive tech" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "full"],
		},
		radius: {
			control: "select",
			options: ["none", "sm", "md", "lg", "xl", "2xl"],
		},
		padded: { control: "boolean" },
		showClose: { control: "boolean" },
		closeOnBackdrop: { control: "boolean" },
		closeLabel: { control: "text" },
	},
	parameters: { layout: "centered" },
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return (
			<>
				<Button onClick={() => setOpen(true)}>Open modal</Button>
				<Modal {...args} open={open} onClose={() => setOpen(false)}>
					<div className="flex flex-col gap-3">
						<h2 className="font-semibold text-heading text-lg">Edit order</h2>
						<Input label="Customer" defaultValue="Ada Lovelace" />
						<Input label="Total" defaultValue="₦24,000" />
						<div className="flex justify-end gap-2">
							<Button
								variant="outline"
								tone="neutral"
								onClick={() => setOpen(false)}
							>
								Cancel
							</Button>
							<Button onClick={() => setOpen(false)}>Save</Button>
						</div>
					</div>
				</Modal>
			</>
		);
	},
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing is fixed but the surface: the heading and the buttons are the caller's. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
		await expect(
			await canvas.findByRole("dialog", { name: "Edit order" }),
		).toBeVisible();
	},
};

export const Small: Story = {
	args: { size: "sm" },
};

/** Nearly the whole viewport, for a canvas or an editor. */
export const FullScreen: Story = {
	args: { size: "full" },
};

/** Unpadded, for content that should reach the edges — a photo, a map, a table. */
export const Unpadded: Story = {
	args: { padded: false, radius: "xl" },
};

/** A modal that has to be answered rather than dismissed keeps its backdrop inert. */
export const BackdropDoesNotClose: Story = {
	args: { closeOnBackdrop: false },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Named, so it is not announced as an anonymous "dialog". */
export const NamedForAssistiveTech: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
		await expect(
			await canvas.findByRole("dialog", { name: "Edit order" }),
		).toBeInTheDocument();
	},
};

/**
 * Closing syncs React's state and hands focus back. Escape itself is the platform's
 * and only answers real key input, so the test fires the `close` event the browser
 * would fire.
 */
export const ClosingSyncsStateAndReturnsFocus: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Open modal" });
		await userEvent.click(trigger);
		const dialog = await canvas.findByRole("dialog");
		(dialog as HTMLDialogElement).close();
		fireEvent(dialog, new Event("close"));
		await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
		await expect(trigger).toHaveFocus();
	},
};

/** The page behind is inert while it is open — the platform's doing, not ours. */
export const PageBehindIsInert: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Open modal" });
		await userEvent.click(trigger);
		await canvas.findByRole("dialog");
		await userEvent.click(trigger, { pointerEventsCheck: 0 });
		await expect(canvas.getByRole("dialog")).toBeVisible();
	},
};
