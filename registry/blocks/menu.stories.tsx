import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { Menu, MENU_RADII, type MenuAction } from "@/components/ui/blocks/menu";
import { SIZES } from "@/lib/utils/scales";
import {
	ANCHOR_ALIGNS,
	ANCHOR_SIDES,
} from "@/components/ui/blocks/overlay-shared";

const ACTIONS: MenuAction[] = [
	{ id: "edit", label: "Edit order", shortcut: "E", onSelect: fn() },
	{ id: "duplicate", label: "Duplicate", shortcut: "D", onSelect: fn() },
	{ id: "archive", label: "Archive", onSelect: fn() },
	{
		id: "delete",
		label: "Delete order",
		danger: true,
		separatorBefore: true,
		onSelect: fn(),
	},
];

const meta = {
	title: "Blocks/Overlay/Menu",
	component: Menu,
	args: {
		actions: ACTIONS,
		label: "Order actions",
		side: "bottom",
		align: "start",
		size: "md",
		radius: "md",
		open: false,
		onOpenChange: () => {},
		trigger: (
			<Button variant="outline" tone="neutral">
				Actions
			</Button>
		),
	},
	argTypes: {
		trigger: { control: false },
		actions: { control: false },
		open: { control: false },
		onOpenChange: { control: false },
		label: { control: "text", description: "Names the set of actions" },
		side: {
			control: "inline-radio",
			options: [...ANCHOR_SIDES],
		},
		align: { control: "inline-radio", options: [...ANCHOR_ALIGNS] },
		size: {
			control: "select",
			options: [...SIZES],
		},
		radius: { control: "select", options: [...MENU_RADII] },
	},
	parameters: { layout: "centered" },
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return <Menu {...args} open={open} onOpenChange={setOpen} />;
	},
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Actions, not choices — focus moves onto the items, which is what separates a menu
 * from a dropdown.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		const menu = await canvas.findByRole("menu", { name: "Order actions" });
		await expect(within(menu).getAllByRole("menuitem")).toHaveLength(4);
	},
};

/** A destructive item takes danger text, and a rule above it sets it apart. */
export const WithADangerousAction: Story = {
	args: {
		actions: [
			{ id: "edit", label: "Edit order", onSelect: fn() },
			{
				id: "delete",
				label: "Delete order",
				danger: true,
				separatorBefore: true,
				onSelect: fn(),
			},
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		const menu = await canvas.findByRole("menu");
		await expect(
			within(menu).getByRole("menuitem", { name: "Delete order" }),
		).toHaveClass("text-danger-text");
		await expect(within(menu).getByRole("separator")).toBeInTheDocument();
	},
};

/** Icons and shortcuts ride along; the shortcut is shown, never bound for you. */
export const WithIconsAndShortcuts: Story = {
	args: {
		actions: ACTIONS.map((action) => ({
			...action,
			icon: (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
					className="size-[1em] shrink-0"
				>
					<circle cx="12" cy="12" r="10" />
				</svg>
			),
		})),
	},
};

/** An action that is really a navigation is a link, so it can be opened in a tab. */
export const WithALink: Story = {
	args: {
		actions: [
			{ id: "view", label: "View order", href: "#/orders/1042" },
			{ id: "edit", label: "Edit order", onSelect: fn() },
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		const item = await canvas.findByRole("menuitem", { name: "View order" });
		await expect(item).toHaveAttribute("href", "#/orders/1042");
	},
};

/** An action that cannot run right now stays in the list and is skipped by the arrows. */
export const WithADisabledAction: Story = {
	args: {
		actions: [
			{ id: "edit", label: "Edit order", onSelect: fn() },
			{ id: "refund", label: "Refund", disabled: true },
			{ id: "archive", label: "Archive", onSelect: fn() },
		],
	},
};

/** Item padding, text and panel width together. */
export const Sizes: Story = {
	render: function Render(args) {
		const [open, setOpen] = useState<string>();
		return (
			<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
				{SIZES.map((size) => (
					<Menu
						{...args}
						key={size}
						size={size}
						label={`Order actions at ${size}`}
						open={open === size}
						onOpenChange={(next) => setOpen(next ? size : undefined)}
						trigger={
							<Button variant="outline" tone="neutral" size={size}>
								{size}
							</Button>
						}
					/>
				))}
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

/** A click runs the item's action and closes the menu. */
export const RunningAnAction: Story = {
	args: {
		actions: [
			{ id: "edit", label: "Edit order", onSelect: fn() },
			{ id: "duplicate", label: "Duplicate", onSelect: fn() },
		],
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await userEvent.click(
			await canvas.findByRole("menuitem", { name: "Duplicate" }),
		);
		await expect(args.actions[1].onSelect).toHaveBeenCalledOnce();
		await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
	},
};

/**
 * The menu pattern moves focus onto the item, which is what separates it from a
 * dropdown: a menu item is a control, so focus belongs where the action is.
 */
export const KeyboardMovesFocusOntoItems: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await waitFor(async () =>
			expect(
				await canvas.findByRole("menuitem", { name: /Edit order/ }),
			).toHaveFocus(),
		);
		await userEvent.keyboard("{ArrowDown}");
		await expect(
			canvas.getByRole("menuitem", { name: /Duplicate/ }),
		).toHaveFocus();
	},
};

/** Arrows wrap around the ends, because a list of actions is a loop. */
export const KeyboardWrapsAround: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await canvas.findByRole("menu");
		await userEvent.keyboard("{ArrowUp}");
		await expect(
			canvas.getByRole("menuitem", { name: /Delete order/ }),
		).toHaveFocus();
	},
};

/** Home and End jump to the ends. */
export const KeyboardJumpsToEnds: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await canvas.findByRole("menu");
		await userEvent.keyboard("{End}");
		await expect(
			canvas.getByRole("menuitem", { name: /Delete order/ }),
		).toHaveFocus();
		await userEvent.keyboard("{Home}");
		await expect(
			canvas.getByRole("menuitem", { name: /Edit order/ }),
		).toHaveFocus();
	},
};

/** Typing jumps to a label. */
export const KeyboardTypeaheadJumps: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await canvas.findByRole("menu");
		await userEvent.keyboard("ar");
		await expect(
			canvas.getByRole("menuitem", { name: /Archive/ }),
		).toHaveFocus();
	},
};

/** Escape closes and hands focus back to the trigger. */
export const KeyboardEscapeCloses: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Actions" });
		await userEvent.click(trigger);
		await canvas.findByRole("menu");
		await userEvent.keyboard("{Escape}");
		await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
		await expect(trigger).toHaveFocus();
	},
};

/** Enter runs the focused item. */
export const KeyboardRunsAnAction: Story = {
	args: {
		actions: [{ id: "edit", label: "Edit order", onSelect: fn() }],
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await canvas.findByRole("menu");
		await userEvent.keyboard("{Enter}");
		await expect(args.actions[0].onSelect).toHaveBeenCalled();
	},
};
