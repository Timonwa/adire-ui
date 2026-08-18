import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Alert } from "@/components/ui/blocks/alert";
import { Button } from "@/components/ui/base/button";
import {
	LIVE_LEVELS,
	PASSIVE_VARIANTS,
	RADIUS_STEPS,
	SIZES,
	TONES,
} from "@/lib/utils/scales";

const meta = {
	title: "Blocks/Feedback/Alert",
	component: Alert,
	args: {
		children: "Your changes were saved.",
		variant: "soft",
		tone: "info",
		size: "md",
		radius: "lg",
		live: "off",
	},
	argTypes: {
		title: { control: "text", description: "Short lead line" },
		headingLevel: {
			control: "select",
			options: [undefined, 2, 3, 4, 5, 6],
			description: "Promotes the title to a heading — leave unset for banners",
		},
		variant: {
			control: "select",
			options: [...PASSIVE_VARIANTS],
			description: "How the banner is painted",
		},
		tone: {
			control: "select",
			options: [...TONES],
			description: "Which color family it speaks",
		},
		size: {
			control: "select",
			options: [...SIZES],
			description: "Padding, text and icon size",
		},
		radius: {
			control: "select",
			options: [...RADIUS_STEPS],
			description: "Corner rounding",
		},
		live: {
			control: "select",
			options: [...LIVE_LEVELS],
			description: "How assertively a screen reader announces it on appearing",
		},
		dismissLabel: { control: "text" },
		children: { control: "text" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A message about the thing beside it, not about the page — that is what separates an
 * alert from a banner.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Your changes were saved.")).toBeVisible();
	},
};

/** A title carries the outcome and the body carries what to do about it. */
export const WithTitle: Story = {
	args: {
		title: "Payment failed",
		tone: "danger",
		children: "The card was declined. Try another card or contact your bank.",
	},
};

/**
 * The title becomes a real heading only when asked — an ordinary banner leaves
 * the page's heading outline alone.
 */
export const TitleAsHeading: Story = {
	args: { title: "Scheduled maintenance", headingLevel: 3, tone: "warning" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { level: 3, name: "Scheduled maintenance" }),
		).toBeVisible();
	},
};

/** Confirmations and results — announced without interrupting. */
export const AnnouncedPolitely: Story = {
	args: { live: "polite", tone: "success", children: "Profile updated." },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status")).toHaveTextContent(
			"Profile updated.",
		);
	},
};

/** Errors that must interrupt — use sparingly. */
export const AnnouncedAssertively: Story = {
	args: {
		live: "assertive",
		tone: "danger",
		children: "Session expired. Sign in again to continue.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("alert")).toBeVisible();
	},
};

/**
 * Dismissible only when the message is not load-bearing: nothing the reader must act
 * on should be closable.
 */
export const Dismissible: Story = {
	args: { onDismiss: fn(), title: "Heads up", tone: "warning" },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const dismiss = canvas.getByRole("button", { name: "Dismiss" });
		await userEvent.click(dismiss);
		await expect(args.onDismiss).toHaveBeenCalledOnce();
	},
};

/**
 * The way out, next to the problem. Two actions at most, or the message stops being
 * scannable.
 */
export const WithActions: Story = {
	args: {
		tone: "warning",
		title: "Storage almost full",
		children: "You have used 92% of your plan's storage.",
		actions: (
			<>
				<Button size="sm" tone="warning">
					Upgrade
				</Button>
				<Button size="sm" variant="ghost" tone="warning">
					Manage files
				</Button>
			</>
		),
	},
};

/** Any node can replace the icon; pass `icon={false}` to drop it entirely. */
export const CustomIcon: Story = {
	args: {
		tone: "primary",
		icon: <span className="text-lg leading-none">🎉</span>,
		children: "You are on the early access list.",
	},
};

/**
 * Without the icon, for a short confirmation that does not need a glyph to be
 * understood.
 */
export const WithoutIcon: Story = {
	args: { icon: false, tone: "success", children: "Saved." },
};

/**
 * The full variant × tone matrix. Only the four semantic tones carry a default
 * icon — primary, secondary and neutral have no inherent meaning to signal.
 */
export const VariantsAndTones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{PASSIVE_VARIANTS.map((variant) => (
				<div key={variant} style={{ display: "grid", gap: "0.5rem" }}>
					{TONES.map((tone) => (
						<Alert {...args} key={tone} variant={variant} tone={tone}>
							{`${variant} · ${tone}`}
						</Alert>
					))}
				</div>
			))}
		</div>
	),
};

/** Padding, icon and text together. Match the density of what the alert sits inside. */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{SIZES.map((size) => (
				<Alert {...args} key={size} size={size} onDismiss={fn()}>
					{`Size ${size}`}
				</Alert>
			))}
		</div>
	),
};

/** Rounding; none makes it sit flush inside a card or a table. */
export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{RADIUS_STEPS.map((radius) => (
				<Alert {...args} key={radius} radius={radius}>
					{`Radius ${radius}`}
				</Alert>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** "off" renders no live region, which is right for an alert already on the page. */
export const NotAnnouncedByDefault: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.queryByRole("status")).toBeNull();
		await expect(canvas.queryByRole("alert")).toBeNull();
	},
};

/** The dismiss control is reachable and fires from the keyboard, not just a click. */
export const KeyboardDismisses: Story = {
	args: { onDismiss: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const dismiss = canvas.getByRole("button", { name: "Dismiss" });
		dismiss.focus();
		await expect(dismiss).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(args.onDismiss).toHaveBeenCalled();
	},
};
