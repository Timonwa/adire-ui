import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import { SidePanel } from "@/components/ui/blocks/side-panel";
import { SIZES } from "@/lib/utils/scales";

const meta = {
	title: "Blocks/Overlay/SidePanel",
	component: SidePanel,
	args: {
		title: "Filter palettes",
		description: "Narrow the list down to what you are looking for.",
		edge: "end",
		size: "md",
		showClose: true,
		closeOnBackdrop: true,
		titleHidden: false,
		open: false,
		onClose: () => {},
		children: null,
	},
	argTypes: {
		open: { control: false },
		onClose: { control: false },
		children: { control: false },
		footer: { control: false },
		title: { control: "text" },
		titleHidden: { control: "boolean" },
		description: { control: "text" },
		edge: {
			control: "inline-radio",
			options: ["start", "end", "top", "bottom"],
		},
		size: {
			control: "select",
			options: [...SIZES],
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
				<Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
					Filters
				</Button>
				<SidePanel
					{...args}
					open={open}
					onClose={() => setOpen(false)}
					footer={
						<>
							<Button
								variant="ghost"
								tone="neutral"
								onClick={() => setOpen(false)}
							>
								Clear
							</Button>
							<Button onClick={() => setOpen(false)}>Apply</Button>
						</>
					}
				>
					<div className="flex flex-col gap-3">
						<Input label="Customer" placeholder="Ada" />
						<Input label="Minimum installs" placeholder="1,000" />
					</div>
				</SidePanel>
			</>
		);
	},
} satisfies Meta<typeof SidePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A sheet from the edge, on the platform's top layer, so the page behind it goes inert
 * without any effort.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		await expect(
			await canvas.findByRole("dialog", { name: /Filter palettes/ }),
		).toBeVisible();
	},
};

/** From the start edge — the left in English, the right in Arabic. */
export const FromTheStart: Story = {
	args: { edge: "start" },
};

/** Down from the top edge — a command palette, a notification tray. */
export const FromTheTop: Story = {
	args: { edge: "top", size: "sm" },
};

/** Up from the bottom, which is the sheet a phone expects. */
export const FromTheBottom: Story = {
	args: { edge: "bottom", size: "sm" },
};

/** A wide sheet, for a form or a detail view that needs real room. */
export const Wide: Story = {
	args: { size: "xl" },
};

/** The heading can be hidden while still naming the panel. */
export const HiddenTitle: Story = {
	args: { titleHidden: true, description: undefined },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Named by its own heading, so the name and the visible title cannot drift apart. */
export const NamedByItsHeading: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		const heading = canvas.getByRole("heading", { name: "Filter palettes" });
		await expect(panel).toHaveAttribute("aria-labelledby", heading.id);
	},
};

/** Focus starts on the close button, which is the way out of a panel. */
export const FocusStartsOnTheWayOut: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		await canvas.findByRole("dialog");
		await waitFor(() =>
			expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus(),
		);
	},
};

/**
 * Closing syncs React's state and hands focus back. Escape is the platform's own and
 * answers real key input only, so the test fires the `close` event it would fire.
 */
export const ClosingSyncsStateAndReturnsFocus: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Filters" });
		await userEvent.click(trigger);
		const panel = await canvas.findByRole("dialog");
		(panel as HTMLDialogElement).close();
		fireEvent(panel, new Event("close"));
		await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
		await expect(trigger).toHaveFocus();
	},
};
