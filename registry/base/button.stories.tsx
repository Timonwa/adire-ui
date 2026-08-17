import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/base/button";

const meta = {
	title: "Base/Button",
	component: Button,
	args: {
		children: "Button",
		variant: "solid",
		tone: "primary",
		size: "md",
		radius: "pill",
		loading: false,
		fullWidth: false,
		onClick: fn(),
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["solid", "soft", "outline", "ghost", "link"],
			description: "How the button is painted",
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
			description: "Height and padding preset",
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
			description: "Shows a spinner and blocks interaction",
		},
		fullWidth: {
			control: "boolean",
			description: "Stretches to the container width",
		},
		href: {
			control: "text",
			description: "Renders an anchor instead of a button",
		},
		children: { control: "text" },
	},
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Button" }));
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

/** The full variant × tone matrix — every combination the API can express. */
export const VariantsAndTones: Story = {
	parameters: { layout: "padded" },
	render: (args) => (
		<div style={{ display: "grid", gap: "0.75rem" }}>
			{ALL_VARIANTS.map((variant) => (
				<div
					key={variant}
					style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
				>
					{ALL_TONES.map((tone) => (
						<Button {...args} key={tone} variant={variant} tone={tone}>
							{`${variant} ${tone}`}
						</Button>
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
				<Button {...args} key={size} size={size}>
					{size}
				</Button>
			))}
		</div>
	),
};

/** Every corner the radius axis can take. */
export const Radii: Story = {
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
				<Button {...args} key={radius} radius={radius}>
					{radius}
				</Button>
			))}
		</div>
	),
};

export const Loading: Story = {
	args: { loading: true },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		const button = canvas.getByRole("button");
		/* Stays focusable and announced while loading — a disabled button would
		   drop focus to <body> and silence aria-busy — but activation is inert. */
		await expect(button).not.toBeDisabled();
		await expect(button).toHaveAttribute("aria-disabled", "true");
		await expect(button).toHaveAttribute("aria-busy", "true");
		await userEvent.click(button);
		await expect(args.onClick).not.toHaveBeenCalled();
	},
};

export const Disabled: Story = {
	args: { disabled: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("button")).toBeDisabled();
	},
};

export const AsLink: Story = {
	args: { href: "https://example.com", children: "Visit site" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link", { name: "Visit site" });
		await expect(link).toHaveAttribute("href", "https://example.com");
	},
};

export const FullWidth: Story = {
	args: { fullWidth: true },
	parameters: { layout: "padded" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour with the defaults, setting at most a spy so the behaviour
   can be observed. Anything that sets a prop to show it is a variation and belongs
   above, whatever it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Operable from the keyboard alone, by the platform's own rules: a button takes
 * focus in document order and fires on both Enter and Space.
 */
export const KeyboardActivates: Story = {
	args: { onClick: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		const button = canvas.getByRole("button");
		await expect(button).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await userEvent.keyboard(" ");
		await expect(args.onClick).toHaveBeenCalledTimes(2);
	},
};
