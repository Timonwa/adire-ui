import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";
import { IconButton } from "@/components/ui/base/icon-button";

/* Story-local icon — the component is icon-library-agnostic. */
function CloseIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
		>
			<path d="M6 6l12 12M18 6L6 18" />
		</svg>
	);
}

const meta = {
	title: "Base/IconButton",
	component: IconButton,
	args: {
		label: "Close",
		variant: "ghost",
		tone: "neutral",
		size: "md",
		radius: "full",
		loading: false,
		children: <CloseIcon />,
		onClick: fn(),
	},
	argTypes: {
		label: {
			control: "text",
			description:
				"Accessible name — required; icon-only buttons are nameless without it",
		},
		variant: {
			control: "select",
			options: ["solid", "soft", "outline", "ghost", "link"],
			description: "How it's painted (shared with Button)",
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
			description: "Square box and icon size together",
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
		loading: {
			control: "boolean",
			description: "Swaps the icon for a spinner",
		},
	},
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		/* The label IS the accessible name. */
		await userEvent.click(canvas.getByRole("button", { name: "Close" }));
		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};

const ALL_VARIANTS = ["solid", "soft", "outline", "ghost", "link"] as const;
const ALL_TONES = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info",
] as const;

/** The full variant × tone matrix. */
export const VariantsAndTones: Story = {
	parameters: { layout: "padded" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div key={variant} style={{ display: "flex", gap: "0.75rem" }}>
					{ALL_TONES.map((tone) => (
						<IconButton {...args} key={tone} variant={variant} tone={tone} />
					))}
				</div>
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<IconButton {...args} key={size} size={size} />
			))}
		</div>
	),
};

export const Radii: Story = {
	args: { variant: "soft", tone: "primary" },
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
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
				<IconButton {...args} key={radius} radius={radius} />
			))}
		</div>
	),
};

/** Flush beside Button at every size — the ladders match step for step. */
export const MatchesButtonHeights: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<div
					key={size}
					style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
				>
					<Button size={size}>Save changes</Button>
					<IconButton
						{...args}
						size={size}
						label="Delete"
						variant="soft"
						tone="danger"
					/>
				</div>
			))}
		</div>
	),
};

export const Loading: Story = {
	args: {
		loading: true,
		variant: "soft",
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const button = canvas.getByRole("button", { name: "Close" });
		await expect(button).not.toBeDisabled();
		await expect(button).toHaveAttribute("aria-disabled", "true");
		await expect(button).toHaveAttribute("aria-busy", "true");
		await userEvent.click(button);
		await expect(args.onClick).not.toHaveBeenCalled();
	},
};

export const AsLink: Story = {
	args: { href: "https://example.com", label: "Open settings" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("link", { name: "Open settings" }),
		).toHaveAttribute("href", "https://example.com");
	},
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** An icon-only control is still a button: focusable, and fired by Enter and Space. */
export const KeyboardActivates: Story = {
	args: { onClick: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		await expect(canvas.getByRole("button")).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(args.onClick).toHaveBeenCalled();
	},
};
