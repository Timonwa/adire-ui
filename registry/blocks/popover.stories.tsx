import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import { Popover, POPOVER_RADII } from "@/components/ui/blocks/popover";
import { SIZES, type Size } from "@/lib/utils/scales";
import {
	ANCHOR_ALIGNS,
	ANCHOR_SIDES,
} from "@/components/ui/blocks/overlay-shared";

const meta = {
	title: "Blocks/Overlay/Popover",
	component: Popover,
	args: {
		label: "Filter palettes",
		side: "bottom",
		align: "start",
		size: "md",
		radius: "lg",
		showLabel: true,
		/* Supplied so the args type is satisfied; the shared render below owns the
		   open state and the panel's contents. */
		open: false,
		onOpenChange: () => {},
		children: null,
		trigger: (
			<Button variant="outline" tone="neutral">
				Filter
			</Button>
		),
	},
	argTypes: {
		trigger: { control: false, description: "The control that opens it" },
		open: { control: false },
		onOpenChange: { control: false },
		label: { control: "text", description: "Names the panel" },
		showLabel: { control: "boolean" },
		side: {
			control: "inline-radio",
			options: [...ANCHOR_SIDES],
		},
		align: { control: "inline-radio", options: [...ANCHOR_ALIGNS] },
		size: {
			control: "inline-radio",
			options: [...SIZES],
		},
		radius: {
			control: "select",
			options: [...POPOVER_RADII],
		},
		closeLabel: { control: "text" },
		children: { control: false },
	},
	parameters: { layout: "centered" },
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return (
			<Popover {...args} open={open} onOpenChange={setOpen}>
				<div className="flex flex-col gap-2">
					<Input label="Customer" placeholder="Ada" size="sm" />
					<Button size="sm" onClick={() => setOpen(false)}>
						Apply
					</Button>
				</div>
			</Popover>
		);
	},
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A panel anchored to its trigger, holding content the reader interacts with — the
 * page behind stays usable.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await expect(
			canvas.getByRole("group", { name: "Filter palettes" }),
		).toBeVisible();
	},
};

/** Without the heading the panel is bare — its name still reaches assistive tech. */
export const WithoutVisibleLabel: Story = {
	args: { showLabel: false },
};

/** Prefers the top edge, and still flips if there is no room there. */
export const AboveTheTrigger: Story = {
	args: { side: "top" },
};

/** The panel's end edge meets the trigger's, for a control at the end of a row. */
export const AlignedToTheEnd: Story = {
	args: { align: "end" },
};

/** Panel width and the text inside it. */
/**
 * Panel width and the text inside it. A popover is not modal, so one trigger per step
 * can sit in a row — open any two to compare them.
 */
export const Sizes: Story = {
	render: function Render(args) {
		const [openSize, setOpenSize] = useState<Size | null>(null);
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
				{SIZES.map((size) => (
					<Popover
						{...args}
						key={size}
						size={size}
						label={`Filter at ${size}`}
						open={openSize === size}
						onOpenChange={(next) => setOpenSize(next ? size : null)}
						trigger={
							<Button variant="outline" tone="neutral" size={size}>
								{size}
							</Button>
						}
					>
						<Input label="Customer" placeholder="Ada" size="sm" />
					</Popover>
				))}
			</div>
		);
	},
};

/**
 * Non-modal: the page behind stays scrollable and clickable while the panel is open.
 * A dialog does the opposite — everything behind it is inert until it closes.
 */
export const PageBehindStaysUsable: Story = {
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		const [count, setCount] = useState(0);
		return (
			<div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
				<Popover {...args} open={open} onOpenChange={setOpen}>
					<Input label="Customer" placeholder="Ada" size="sm" />
				</Popover>
				<Button
					variant="ghost"
					tone="neutral"
					onClick={() => setCount(count + 1)}
				>
					{`Clicked ${count} times`}
				</Button>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		/* The button behind the open panel still works. */
		await userEvent.click(canvas.getByRole("button", { name: /Clicked/ }));
		await expect(
			canvas.getByRole("button", { name: "Clicked 1 times" }),
		).toBeVisible();
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Focus moves into the panel, because the panel holds controls to reach. */
export const FocusMovesIntoThePanel: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await expect(
			canvas.getByRole("textbox", { name: "Customer" }),
		).toHaveFocus();
	},
};

/** Escape closes it and hands focus back to the trigger. */
export const KeyboardEscapeCloses: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Filter" });
		await userEvent.click(trigger);
		await userEvent.keyboard("{Escape}");
		await expect(
			canvas.queryByRole("group", { name: "Filter palettes" }),
		).toBeNull();
	},
};

/** A click outside closes it too, since nothing is blocking the page. */
export const ClickOutsideCloses: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await userEvent.click(document.body);
		await expect(
			canvas.queryByRole("group", { name: "Filter palettes" }),
		).toBeNull();
	},
};

/** The trigger says whether it is open, and what it controls. */
export const TriggerAnnouncesState: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Filter" });
		const anchor = trigger.parentElement;
		await expect(anchor).toHaveAttribute("aria-expanded", "false");
		await userEvent.click(trigger);
		await expect(anchor).toHaveAttribute("aria-expanded", "true");
	},
};
