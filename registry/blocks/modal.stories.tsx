import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import {
	MODAL_RADII,
	MODAL_SIZES,
	Modal,
	type ModalSize,
} from "@/components/ui/blocks/modal";

const meta = {
	title: "Blocks/Overlay/Modal",
	component: Modal,
	args: {
		label: "Edit palette",
		size: "lg",
		radius: "lg",
		padded: true,
		dismissible: true,
		busy: false,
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
			options: [...MODAL_SIZES],
		},
		radius: {
			control: "select",
			options: [...MODAL_RADII],
		},
		padded: { control: "boolean" },
		dismissible: {
			control: "boolean",
			description: "False takes away the close button, the backdrop and Escape",
		},
		busy: {
			control: "boolean",
			description: "Locks every way out while something inside is running",
		},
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
						<h2 className="font-semibold text-heading text-lg">Edit palette</h2>
						<Input label="Author" defaultValue="Ada Lovelace" />
						<Input label="Installs" defaultValue="24,000" />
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
			await canvas.findByRole("dialog", { name: "Edit palette" }),
		).toBeVisible();
	},
};

/**
 * Every width the panel takes, from a one-field task up to `full`, which is nearly the
 * whole viewport. One at a time: a modal owns the top layer, so they cannot be lined
 * up side by side the way a button ladder can.
 */
export const Sizes: Story = {
	render: function Render(args) {
		const [openSize, setOpenSize] = useState<ModalSize | null>(null);
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
				{MODAL_SIZES.map((size) => (
					<Button
						key={size}
						variant="outline"
						tone="neutral"
						onClick={() => setOpenSize(size)}
					>
						{size}
					</Button>
				))}
				{openSize && (
					<Modal
						{...args}
						open
						size={openSize}
						label={`Modal at ${openSize}`}
						onClose={() => setOpenSize(null)}
					>
						<div className="flex flex-col gap-3">
							<h2 className="font-semibold text-heading text-lg">
								size={openSize}
							</h2>
							<Input label="Author" defaultValue="Ada Lovelace" />
							<div className="flex justify-end">
								<Button onClick={() => setOpenSize(null)}>Done</Button>
							</div>
						</div>
					</Modal>
				)}
			</div>
		);
	},
};

/** A narrow panel, for a task with one or two fields. */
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

/**
 * Nothing dismisses it — no close button, no backdrop, no Escape — for a modal that has
 * to be finished rather than abandoned. Whatever is inside owns the only way out, so it
 * must offer one.
 */
export const MustBeFinished: Story = {
	args: { dismissible: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
		const modal = await canvas.findByRole("dialog");
		/* Even with showClose left true in the meta: dismissible wins, or a modal that
		   cannot be dismissed would ship with a button that dismisses it. */
		await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
		await userEvent.keyboard("{Escape}");
		await expect(modal).toBeVisible();
		await userEvent.click(modal);
		await expect(modal).toBeVisible();
	},
};

/**
 * While something inside is running, every way out is shut: leaving mid-flight abandons
 * work already started, with nothing left on screen to say it is still going.
 */
export const Busy: Story = {
	args: { busy: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
		const modal = await canvas.findByRole("dialog");
		await expect(canvas.getByRole("button", { name: "Close" })).toBeDisabled();
		await userEvent.keyboard("{Escape}");
		await expect(modal).toBeVisible();
		await userEvent.click(modal);
		await expect(modal).toBeVisible();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Named, so it is not announced as an anonymous "dialog". */
export const NamedForAssistiveTech: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
		await expect(
			await canvas.findByRole("dialog", { name: "Edit palette" }),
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
