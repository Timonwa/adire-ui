import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Avatar } from "@/components/ui/base/avatar";

const meta = {
	title: "Base/Avatar",
	component: Avatar,
	args: {
		name: "Ada Lovelace",
		size: "md",
		radius: "full",
		tone: "auto",
	},
	argTypes: {
		src: { control: "text", description: "Image URL — wins over initials" },
		name: {
			control: "text",
			description: "Drives initials, auto tone, and alt text",
		},
		alt: { control: "text", description: "Image alt; defaults to the name" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Diameter and initials text size",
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
		tone: {
			control: "select",
			options: [
				"auto",
				"primary",
				"secondary",
				"neutral",
				"success",
				"warning",
				"danger",
				"info",
			],
			description:
				"Initials-chip color; auto derives a stable tone from the name",
		},
	},
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const avatar = canvas.getByRole("img", { name: "Ada Lovelace" });
		/* First + last word initials — middle names never leak in. */
		await expect(avatar).toHaveTextContent("AL");
	},
};

export const WithImage: Story = {
	args: {
		src: "https://api.dicebear.com/9.x/avataaars/svg?seed=Ada",
		name: "Ada Lovelace",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByAltText("Ada Lovelace")).toBeVisible();
	},
};

export const BrokenImageFallsBack: Story = {
	args: {
		src: "https://example.invalid/nope.png",
		name: "Grace Hopper",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		/* onError flips to the initials chip instead of a broken-image glyph —
		   findByText waits out the image's failure. */
		await expect(await canvas.findByText("GH")).toBeVisible();
	},
};

export const NoNameSilhouette: Story = {
	args: { name: undefined },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("img", { name: "Avatar" })).toBeVisible();
	},
};

/** alt="" marks it decorative — hidden from assistive tech, not unnamed. */
export const Decorative: Story = {
	args: { alt: "", name: undefined },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Avatar {...args} key={size} size={size} />
			))}
		</div>
	),
};

export const AutoTones: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
			{[
				"Ada Lovelace",
				"Grace Hopper",
				"Alan Turing",
				"Katherine Johnson",
				"Tim Berners-Lee",
				"Margaret Hamilton",
			].map((name) => (
				<Avatar {...args} key={name} name={name} />
			))}
		</div>
	),
};

/** The seven explicit tones (auto derives one of these from the name). */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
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
				<Avatar {...args} key={tone} tone={tone} name={tone} />
			))}
		</div>
	),
};

/** Every corner the radius axis can take. */
export const Radii: Story = {
	args: { size: "xl" },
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
				<Avatar {...args} key={radius} radius={radius} />
			))}
		</div>
	),
};

export const Group: Story = {
	render: (args) => (
		<div style={{ display: "flex" }}>
			{["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson"].map(
				(name, index) => (
					<Avatar
						{...args}
						key={name}
						name={name}
						className={index > 0 ? "-ms-2 ring-2 ring-bg" : "ring-2 ring-bg"}
					/>
				),
			)}
		</div>
	),
};
