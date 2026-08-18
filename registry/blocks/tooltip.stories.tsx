import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "@/components/ui/base/icon-button";
import { Button } from "@/components/ui/base/button";
import { Tooltip } from "@/components/ui/blocks/tooltip";

const meta = {
	title: "Blocks/Overlay/Tooltip",
	component: Tooltip,
	args: {
		content: "Orders you have not shipped yet",
		side: "top",
		align: "center",
		size: "md",
		delay: 400,
		children: (
			<Button variant="outline" tone="neutral">
				Pending
			</Button>
		),
	},
	argTypes: {
		content: { control: "text" },
		children: { control: false, description: "The element it describes" },
		side: {
			control: "inline-radio",
			options: ["top", "bottom", "start", "end"],
		},
		align: { control: "inline-radio", options: ["start", "center", "end"] },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		delay: {
			control: "number",
			description: "Hover delay in ms; focus ignores it",
		},
		asLabel: {
			control: "boolean",
			description: "Names the control instead of describing it",
		},
	},
	parameters: { layout: "centered" },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sides: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "2rem" }}>
			{(["top", "bottom", "start", "end"] as const).map((side) => (
				<Tooltip {...args} key={side} side={side} content={`Shown at ${side}`}>
					<Button variant="outline" tone="neutral">
						{side}
					</Button>
				</Tooltip>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Tooltip {...args} key={size} size={size} content={`Size ${size}`}>
					<Button variant="outline" tone="neutral" size={size}>
						{size}
					</Button>
				</Tooltip>
			))}
		</div>
	),
};

/** No delay, for a control whose meaning is not obvious at a glance. */
export const NoDelay: Story = {
	args: { delay: 0 },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Focus shows it at once — a reader who tabbed here has already asked for it. */
export const FocusShowsItImmediately: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		canvas.getByRole("button", { name: "Pending" }).focus();
		/* findBy, not getBy: showing it is a state change, so the query has to wait. */
		await expect(await canvas.findByRole("tooltip")).toBeVisible();
	},
};

/** It describes the control, so a screen reader reads the name and then the tip. */
export const DescribesTheControl: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Pending" });
		trigger.focus();
		const tip = await canvas.findByRole("tooltip");
		await expect(trigger).toHaveAttribute("aria-describedby", tip.id);
	},
};

/**
 * Escape dismisses it without moving the pointer, so a tip covering the text under it
 * can be cleared. WCAG 1.4.13 requires this of any hover-triggered content.
 */
export const KeyboardEscapeDismisses: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Pending" });
		trigger.focus();
		await expect(await canvas.findByRole("tooltip")).toBeVisible();
		await userEvent.keyboard("{Escape}");
		await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
	},
};

/**
 * `asLabel` names an icon-only control rather than describing it — for the case
 * where the tip is the only name there is.
 */
export const AsTheControlsName: Story = {
	args: {
		asLabel: true,
		content: "Archive order",
		children: (
			<IconButton label="Archive order" variant="ghost" tone="neutral">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<rect width="20" height="5" x="2" y="3" rx="1" />
					<path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
					<path d="M10 12h4" />
				</svg>
			</IconButton>
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Archive order" });
		trigger.focus();
		/* Asserted through the wiring rather than by role: once the tip IS the
		   control's name, it stops being exposed as a node of its own. */
		await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
		const tip = document.getElementById(
			trigger.getAttribute("aria-labelledby") as string,
		);
		await expect(tip).toHaveTextContent("Archive order");
	},
};
