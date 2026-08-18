import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { UsageMeter } from "@/components/ui/blocks/usage-meter";

const gb = (amount: number) => `${amount} GB`;

const meta = {
	title: "Blocks/Display/UsageMeter",
	component: UsageMeter,
	args: {
		label: "Storage",
		value: 4.2,
		limit: 10,
		format: gb,
		tone: "primary",
		size: "md",
	},
	argTypes: {
		value: { control: "number" },
		limit: { control: "number" },
		label: { control: "text" },
		format: { control: false, description: "Formats both numbers" },
		thresholds: {
			control: false,
			description: "Fractions at which the bar warms, or false for one tone",
		},
		tone: {
			control: "inline-radio",
			options: ["primary", "secondary", "neutral", "info"],
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		summary: { control: false, description: "Replaces the numbers line" },
		description: { control: "text" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof UsageMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Past 80% it warms to amber — a quota filling up is news, unlike progress. */
export const NearingTheLimit: Story = {
	args: { value: 8.4 },
};

/** Past 95% it turns red. */
export const AlmostFull: Story = {
	args: { value: 9.8, description: "Uploads stop at 10 GB." },
};

/** Over the limit is said in words: a full bar cannot show by how much. */
export const OverTheLimit: Story = {
	args: { value: 11.5 },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Over by 1.5 GB")).toBeVisible();
	},
};

export const Empty: Story = {
	args: { value: 0 },
};

/** With thresholds off the bar keeps its tone however full it gets. */
export const WithoutThresholds: Story = {
	args: { value: 9.5, thresholds: false },
};

/** Counts rather than sizes — the formatter decides how both numbers read. */
export const SeatCount: Story = {
	args: {
		label: "Seats",
		value: 18,
		limit: 20,
		format: (amount: number) => `${amount}`,
		description: "Invite more people on the Team plan.",
	},
};

/** Replace the numbers line when the quota is better said another way. */
export const CustomSummary: Story = {
	args: {
		label: "API calls",
		value: 742_000,
		limit: 1_000_000,
		summary: "742k of 1M this month",
	},
};

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
			{(["primary", "secondary", "neutral", "info"] as const).map((tone) => (
				<UsageMeter {...args} key={tone} tone={tone} label={`Tone ${tone}`} />
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.25rem", maxWidth: "26rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<UsageMeter {...args} key={size} size={size} label={`Size ${size}`} />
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

/**
 * A meter, not a progress bar: progress measures a task moving to completion, a
 * meter a level within a range. The value read out is the formatted line, not a
 * percentage, so it matches what is on screen.
 */
export const AnnouncedAsAMeter: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const meter = canvas.getByRole("meter", { name: "Storage" });
		await expect(meter).toHaveAttribute("aria-valuenow", "4.2");
		await expect(meter).toHaveAttribute("aria-valuemax", "10");
		await expect(meter).toHaveAttribute("aria-valuetext", "4.2 GB of 10 GB");
	},
};

/** The numbers are always on screen, so the tone is never the only warning. */
export const NotToneAlone: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("4.2 GB of 10 GB")).toBeVisible();
	},
};
