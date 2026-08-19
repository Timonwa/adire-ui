import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import {
	SIDE_PANEL_WIDTHS,
	SidePanel,
	type SidePanelEdge,
	type SidePanelWidth,
} from "@/components/ui/blocks/side-panel";
import { SIZES, type Size } from "@/lib/utils/scales";

/* Enough fields to fill the body, so a panel's height and its scrolling are visible —
   with two inputs a drawer from the top looks like a bar rather than a form. */
function Fields() {
	return (
		<div className="flex flex-col gap-3">
			<Input label="Author" placeholder="Ada Lovelace" />
			<Input label="Minimum installs" placeholder="1,000" />
			<Input label="Published after" placeholder="2026-01-01" />
			<Input label="Swatches" placeholder="12" />
			<Input label="Contrast at least" placeholder="4.5" />
			<Input label="Registry path" placeholder="@adire/indigo-wax" />
		</div>
	);
}

const meta = {
	title: "Blocks/Overlay/SidePanel",
	component: SidePanel,
	args: {
		title: "Filter palettes",
		description: "Narrow the list down to what you are looking for.",
		edge: "end",
		width: "md",
		size: "md",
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
		footer: { control: false, description: "Pinned below the body" },
		title: { control: "text" },
		description: { control: "text" },
		edge: {
			control: "inline-radio",
			options: ["start", "end", "top", "bottom"],
		},
		width: {
			control: "select",
			options: [...SIDE_PANEL_WIDTHS],
			description: "How far the panel comes in — full takes the whole screen",
		},
		size: {
			control: "select",
			options: [...SIZES],
			description: "Padding, heading and close button — not the panel's width",
		},
		dismissible: {
			control: "boolean",
			description: "False takes away the close button, the backdrop and Escape",
		},
		busy: {
			control: "boolean",
			description: "Locks every way out, and blocks the body and footer",
		},
		busyLabel: { control: "text" },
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
								variant="outline"
								tone="neutral"
								onClick={() => setOpen(false)}
							>
								Cancel
							</Button>
							<Button onClick={() => setOpen(false)}>Apply</Button>
						</>
					}
				>
					<Fields />
				</SidePanel>
			</>
		);
	},
} satisfies Meta<typeof SidePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A drawer from the reading end, with a heading, a scrolling body and pinned actions. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		await expect(
			await canvas.findByRole("dialog", { name: /Filter palettes/ }),
		).toBeVisible();
	},
};

/**
 * How far it comes in: a width on the side edges, a height on the others. `full` is its
 * own story, since it stops being a panel.
 */
export const Widths: Story = {
	render: function Render(args) {
		const [openWidth, setOpenWidth] = useState<SidePanelWidth | null>(null);
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
				{SIDE_PANEL_WIDTHS.filter((width) => width !== "full").map((width) => (
					<Button
						key={width}
						variant="outline"
						tone="neutral"
						onClick={() => setOpenWidth(width)}
					>
						{width}
					</Button>
				))}
				{openWidth && (
					<SidePanel
						{...args}
						open
						width={openWidth}
						title={`Filter palettes (${openWidth})`}
						onClose={() => setOpenWidth(null)}
					>
						<Fields />
					</SidePanel>
				)}
			</div>
		);
	},
};

/** Padding, the heading and the close button, at every step. */
export const Sizes: Story = {
	render: function Render(args) {
		const [openSize, setOpenSize] = useState<Size | null>(null);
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
					<SidePanel
						{...args}
						open
						size={openSize}
						title={`Filter palettes (${openSize})`}
						onClose={() => setOpenSize(null)}
					>
						<Fields />
					</SidePanel>
				)}
			</div>
		);
	},
};

/**
 * Every edge it comes from. `start` and `end` are logical, so they follow the writing
 * direction rather than meaning left and right; the two of them fill the screen's height,
 * while `top` and `bottom` fill its width and take their measure from the same ladder.
 */
export const Edges: Story = {
	render: function Render(args) {
		const [openEdge, setOpenEdge] = useState<SidePanelEdge | null>(null);
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
				{(["start", "end", "top", "bottom"] as const).map((edge) => (
					<Button
						key={edge}
						variant="outline"
						tone="neutral"
						onClick={() => setOpenEdge(edge)}
					>
						{edge}
					</Button>
				))}
				{openEdge && (
					<SidePanel
						{...args}
						open
						edge={openEdge}
						title={`Filter palettes (${openEdge})`}
						onClose={() => setOpenEdge(null)}
					>
						<Fields />
					</SidePanel>
				)}
			</div>
		);
	},
};

/**
 * The whole screen, for a step that deserves the viewport — an editor, an import wizard.
 * Every edge of the panel meets an edge of the screen, so there is no scrim, no border and
 * no rounded corner: nothing is left showing behind it to dim or to frame.
 */
export const FullTakeover: Story = {
	args: { width: "full" },
};

/**
 * No close button, but still dismissible by the backdrop and Escape — for a panel whose
 * footer already offers the way out.
 */
export const WithoutACloseButton: Story = {
	args: { showClose: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
		/* Still leaveable: showClose takes the button away, not the ways out. */
		await userEvent.click(panel);
		await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
	},
};

/**
 * A stray click on the backdrop no longer discards a half-filled form. The close button
 * and Escape still work — this prop guards against the accident, not against leaving.
 */
export const BackdropIgnoresStrayClicks: Story = {
	args: { closeOnBackdrop: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		await userEvent.click(panel);
		await expect(panel).toBeVisible();
		await expect(canvas.getByRole("button", { name: "Close" })).toBeVisible();
	},
};

/**
 * Nothing dismisses it — no close button, no backdrop, no Escape — for a panel that has to
 * be resolved rather than abandoned. Its footer owns the only way out, which is why the
 * actions there are the answers and not a "clear".
 */
export const MustBeAnswered: Story = {
	args: { dismissible: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		/* dismissible wins over showClose, which the meta leaves true. */
		await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
		await userEvent.keyboard("{Escape}");
		await expect(panel).toBeVisible();
		/* The footer still answers it. */
		await expect(canvas.getByRole("button", { name: "Apply" })).toBeVisible();
	},
};

/**
 * While something inside is running, every way out is shut and the body and footer go with
 * it: a form half-saved with the panel gone is worse than a wait. The footer's own buttons
 * are blocked too, which the panel could not do by disabling them one by one.
 */
export const Busy: Story = {
	args: { busy: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		await expect(canvas.getByRole("button", { name: "Close" })).toBeDisabled();
		/* The footer sits inside the inert subtree, so its actions cannot be activated or
		   tabbed to. Testing Library reads roles from the DOM rather than the real
		   accessibility tree, so the button is still queryable — what proves the block is
		   the inert ancestor, not its absence. */
		const apply = canvas.getByRole("button", { name: "Apply" });
		await expect(apply.closest("[inert]")).not.toBeNull();
		await userEvent.keyboard("{Escape}");
		await expect(panel).toBeVisible();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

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

/** Named by its own heading, so the name and the visible title cannot drift apart. */
export const NamedForAssistiveTech: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
		const panel = await canvas.findByRole("dialog");
		const heading = canvas.getByRole("heading", { name: "Filter palettes" });
		await expect(panel).toHaveAttribute("aria-labelledby", heading.id);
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

/** The page behind is inert while it is open — the platform's doing, not ours. */
export const PageBehindIsInert: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Filters" });
		await userEvent.click(trigger);
		await canvas.findByRole("dialog");
		await userEvent.click(trigger, { pointerEventsCheck: 0 });
		await expect(canvas.getByRole("dialog")).toBeVisible();
	},
};
