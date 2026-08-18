import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Input } from "@/components/ui/base/input";
import { Popover } from "@/components/ui/blocks/popover";

const meta = {
	title: "Blocks/Overlay/Popover",
	component: Popover,
	args: {
		label: "Filter orders",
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
			options: ["top", "bottom", "start", "end"],
		},
		align: { control: "inline-radio", options: ["start", "center", "end"] },
		size: {
			control: "inline-radio",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		radius: {
			control: "select",
			options: ["none", "sm", "md", "lg", "xl", "2xl"],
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

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await expect(
			canvas.getByRole("group", { name: "Filter orders" }),
		).toBeVisible();
	},
};

/** Without the heading the panel is bare — its name still reaches assistive tech. */
export const WithoutVisibleLabel: Story = {
	args: { showLabel: false },
};

export const AboveTheTrigger: Story = {
	args: { side: "top" },
};

export const AlignedToTheEnd: Story = {
	args: { align: "end" },
};

export const Sizes: Story = {
	args: { size: "xl" },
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
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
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
			canvas.queryByRole("group", { name: "Filter orders" }),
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
			canvas.queryByRole("group", { name: "Filter orders" }),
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
