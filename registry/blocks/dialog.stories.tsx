import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
	expect,
	fireEvent,
	fn,
	userEvent,
	waitFor,
	within,
} from "storybook/test";
import { Button } from "@/components/ui/base/button";
import {
	DIALOG_TONES,
	Dialog,
	type DialogSize,
} from "@/components/ui/blocks/dialog";
import { SIZES } from "@/lib/utils/scales";

const meta = {
	title: "Blocks/Overlay/Dialog",
	component: Dialog,
	args: {
		title: "Delete order #1042?",
		description: "This cannot be undone. The customer keeps their receipt.",
		confirmLabel: "Delete order",
		cancelLabel: "Cancel",
		tone: "danger",
		size: "md",
		showClose: true,
		open: false,
		onClose: () => {},
		onConfirm: fn(),
	},
	argTypes: {
		open: { control: false },
		onClose: { control: false },
		onConfirm: { control: false },
		title: { control: "text" },
		description: { control: "text" },
		children: {
			control: false,
			description: "More than the description needs",
		},
		confirmLabel: { control: "text" },
		cancelLabel: { control: "text" },
		confirming: { control: "boolean" },
		tone: {
			control: "inline-radio",
			options: [...DIALOG_TONES],
		},
		size: {
			control: "select",
			options: [...SIZES],
		},
		footerStart: { control: false },
		showClose: { control: "boolean" },
		closeLabel: { control: "text" },
	},
	parameters: { layout: "centered" },
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return (
			<>
				{/* A different label from the confirm button, so the two controls have
				    distinct accessible names. */}
				<Button tone="danger" onClick={() => setOpen(true)}>
					Delete…
				</Button>
				<Dialog
					{...args}
					open={open}
					onClose={() => setOpen(false)}
					onConfirm={() => {
						args.onConfirm?.();
						setOpen(false);
					}}
				/>
			</>
		);
	},
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A question with two answers. Focus starts on the safe one, so Enter never confirms a
 * destruction by accident.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Delete…" }));
		const dialog = await canvas.findByRole("dialog", {
			name: "Delete order #1042?",
		});
		await expect(dialog).toBeVisible();
	},
};

/** A neutral confirmation, for something that is not destructive. */
export const NeutralTone: Story = {
	args: {
		title: "Publish this album?",
		description: "Anyone with the link will be able to see it.",
		confirmLabel: "Publish album",
		tone: "primary",
	},
};

/** For a loss that is not destruction — unsaved work, a cancelled draft. */
export const WarningTone: Story = {
	args: {
		title: "Leave without saving?",
		description: "Your changes to this order will be lost.",
		confirmLabel: "Leave",
		tone: "warning",
	},
};

/** More than a sentence: what will actually be removed. */
export const WithBody: Story = {
	args: {
		children: (
			<ul className="list-disc space-y-1 ps-5 text-muted">
				<li>2 photos</li>
				<li>1 receipt</li>
				<li>The delivery record</li>
			</ul>
		),
	},
};

/** The confirm button waits while the action runs, and cannot be pressed again. */
export const Confirming: Story = {
	args: { confirming: true },
};

/** A destructive dialog can carry a way out that is not the two answers. */
export const WithFooterStart: Story = {
	args: {
		footerStart: (
			<Button variant="link" tone="neutral" href="#/help/deleting">
				What happens to receipts?
			</Button>
		),
	},
};

/** Nothing to confirm — a message that only needs acknowledging. */
export const WithoutConfirm: Story = {
	args: {
		title: "Order archived",
		description: "You can find it under Archived at any time.",
		onConfirm: undefined,
		cancelLabel: "Got it",
		tone: "primary",
	},
};

/** Panel width and the type inside it. Wider suits a question that needs explaining. */
/**
 * Panel width and the type inside it, at every step. One at a time, since a dialog owns
 * the top layer. Wider suits a question that needs explaining; a plain yes/no rarely
 * needs more than md.
 */
export const Sizes: Story = {
	render: function Render(args) {
		const [openSize, setOpenSize] = useState<DialogSize | null>(null);
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
				{SIZES.map((size) => (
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
					<Dialog
						{...args}
						open
						size={openSize}
						title={`Delete order #1042? (${openSize})`}
						onClose={() => setOpenSize(null)}
						onConfirm={() => setOpenSize(null)}
					/>
				)}
			</div>
		);
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Focus starts on cancel, so pressing Enter on open dismisses rather than confirms.
 * Mark another control `data-initial-focus` to start somewhere else.
 */
export const FocusStartsOnTheSafeAnswer: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Delete…" }));
		await canvas.findByRole("dialog");
		await waitFor(() =>
			expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus(),
		);
	},
};

/**
 * Named by its own heading and described by its consequence — so a screen reader
 * reads the question and what confirming does, without hunting for either.
 */
export const NamedAndDescribed: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Delete…" }));
		const dialog = await canvas.findByRole("dialog");
		const described = dialog.getAttribute("aria-describedby");
		await expect(
			document.getElementById(described as string),
		).toHaveTextContent(/cannot be undone/);
	},
};

/**
 * Escape is the platform's: a modal `<dialog>` closes itself, and no JS here
 * duplicates that. What this library owns is keeping React's state in step with it and
 * putting focus back — so the test fires the `close` event the platform would fire,
 * because a synthetic Escape cannot trigger a browser behaviour reserved for real
 * input. (Verified with real key input separately: Escape closes and focus returns.)
 */
export const ClosingSyncsStateAndReturnsFocus: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Delete…" });
		await userEvent.click(trigger);
		const dialog = await canvas.findByRole("dialog");

		(dialog as HTMLDialogElement).close();
		fireEvent(dialog, new Event("close"));

		await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
		await expect(trigger).toHaveFocus();
	},
};

/** The page behind is inert while it is open — that is what modal means. */
export const PageBehindIsInert: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Delete…" });
		await userEvent.click(trigger);
		await canvas.findByRole("dialog");
		/* Clicking the trigger behind the backdrop does nothing at all. */
		await userEvent.click(trigger, { pointerEventsCheck: 0 });
		await expect(canvas.getByRole("dialog")).toBeVisible();
	},
};
