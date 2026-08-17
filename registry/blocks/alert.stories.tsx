import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Alert } from "@/components/ui/blocks/alert";
import { Button } from "@/components/ui/base/button";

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
			options: ["solid", "soft", "outline"],
			description: "How the banner is painted",
		},
		tone: {
			control: "select",
			options: [
				"primary",
				"secondary",
				"neutral",
				"success",
				"warning",
				"danger",
				"info",
			],
			description: "Which color family it speaks",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Padding, text and icon size",
		},
		radius: {
			control: "select",
			options: [
				"none",
				"xs",
				"sm",
				"md",
				"lg",
				"xl",
				"2xl",
				"3xl",
				"full",
				"pill",
			],
			description: "Corner rounding",
		},
		live: {
			control: "select",
			options: ["off", "polite", "assertive"],
			description: "How assertively a screen reader announces it on appearing",
		},
		dismissLabel: { control: "text" },
		children: { control: "text" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Your changes were saved.")).toBeVisible();
	},
};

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

export const Dismissible: Story = {
	args: { onDismiss: fn(), title: "Heads up", tone: "warning" },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const dismiss = canvas.getByRole("button", { name: "Dismiss" });
		await userEvent.click(dismiss);
		await expect(args.onDismiss).toHaveBeenCalledOnce();
	},
};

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

export const WithoutIcon: Story = {
	args: { icon: false, tone: "success", children: "Saved." },
};

const ALL_VARIANTS = ["solid", "soft", "outline"] as const;
const ALL_TONES = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info",
] as const;

/**
 * The full variant × tone matrix. Only the four semantic tones carry a default
 * icon — primary, secondary and neutral have no inherent meaning to signal.
 */
export const VariantsAndTones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div key={variant} style={{ display: "grid", gap: "0.5rem" }}>
					{ALL_TONES.map((tone) => (
						<Alert {...args} key={tone} variant={variant} tone={tone}>
							{`${variant} · ${tone}`}
						</Alert>
					))}
				</div>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Alert {...args} key={size} size={size} onDismiss={fn()}>
					{`Size ${size}`}
				</Alert>
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(
				[
					"none",
					"xs",
					"sm",
					"md",
					"lg",
					"xl",
					"2xl",
					"3xl",
					"full",
					"pill",
				] as const
			).map((radius) => (
				<Alert {...args} key={radius} radius={radius}>
					{`Radius ${radius}`}
				</Alert>
			))}
		</div>
	),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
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
