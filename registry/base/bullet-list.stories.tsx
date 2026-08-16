import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BulletList, BulletListItem } from "@/components/ui/base/bullet-list";

const meta = {
	title: "Base/BulletList",
	component: BulletList,
	args: {
		tone: "primary",
		size: "md",
	},
	argTypes: {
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
			description: "Dot color for the whole list; items can override per line",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Text size, dot size, and rhythm",
		},
	},
	render: (args) => (
		<BulletList {...args}>
			<BulletListItem>Unlimited projects with no seat limits</BulletListItem>
			<BulletListItem>Every theme, every component, forever</BulletListItem>
			<BulletListItem>Priority support with a real human</BulletListItem>
		</BulletList>
	),
} satisfies Meta<typeof BulletList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* Real list semantics — a screen reader announces "list, 3 items". */
		await expect(canvas.getByRole("list")).toBeVisible();
		await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
	},
};

/** Every tone the dot can take. */
export const Tones: Story = {
	parameters: { layout: "padded" },
	render: (args) => (
		<div
			style={{
				display: "grid",
				gap: "1.5rem",
				gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
			}}
		>
			{(
				[
					"primary",
					"secondary",
					"neutral",
					"success",
					"warning",
					"danger",
					"info",
				] as const
			).map((tone) => (
				<BulletList {...args} key={tone} tone={tone}>
					<BulletListItem>First {tone} point</BulletListItem>
					<BulletListItem>Second {tone} point</BulletListItem>
				</BulletList>
			))}
		</div>
	),
};

/** Per-item overrides — a pros/cons list from one component. */
export const MixedTones: Story = {
	render: (args) => (
		<BulletList {...args}>
			<BulletListItem tone="success">
				Ships with every base component
			</BulletListItem>
			<BulletListItem tone="success">Dark mode included</BulletListItem>
			<BulletListItem tone="danger">Requires Tailwind v4</BulletListItem>
			<BulletListItem tone="warning">
				Storybook optional but recommended
			</BulletListItem>
		</BulletList>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<BulletList {...args} key={size} size={size}>
					<BulletListItem>Size {size} — first line</BulletListItem>
					<BulletListItem>
						Size {size} — a longer line that wraps to prove the dot stays pinned
						to the first line of text instead of centering against the whole
						paragraph
					</BulletListItem>
				</BulletList>
			))}
		</div>
	),
};
