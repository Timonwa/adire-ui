import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
	AvatarGroup,
	type AvatarGroupPerson,
} from "@/components/ui/blocks/avatar-group";
import { Card, CardDescription, CardTitle } from "@/components/ui/blocks/card";

/* Generated, so the story needs no network. */
const portrait = (from: string, to: string) =>
	"data:image/svg+xml;utf8," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="128" height="128" fill="url(#b)"/><circle cx="64" cy="48" r="22" fill="#f7f3f8"/><path d="M22 128c0-25 19-42 42-42s42 17 42 42z" fill="#f7f3f8"/></svg>`,
	);

const PEOPLE: AvatarGroupPerson[] = [
	{ name: "Ada Lovelace", src: portrait("#c9b3d1", "#7c5b83") },
	{ name: "Grace Hopper", src: portrait("#b3c6d1", "#2f5f7c") },
	{ name: "Katherine Johnson" },
	{ name: "Annie Easley", src: portrait("#d1c2b3", "#7c5f2f") },
	{ name: "Mary Jackson" },
	{ name: "Dorothy Vaughan" },
];

const meta = {
	title: "Blocks/Display/AvatarGroup",
	component: AvatarGroup,
	args: {
		people: PEOPLE,
		label: "Attendees",
		maxVisible: 4,
		size: "md",
		radius: "full",
		tone: "auto",
	},
	argTypes: {
		people: { control: "object" },
		label: { control: "text", description: "Accessible name for the list" },
		maxVisible: {
			control: "number",
			description: "Faces shown; anyone past this becomes the count",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Face diameter; the overlap follows it",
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
			description: "Initials colour; auto derives it from the name",
		},
		remainingLabel: { control: false },
		ringClassName: {
			control: "text",
			description: "Ring colour — match the surface the group sits on",
		},
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four faces and a count for the rest. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("list", { name: "Attendees" });
		/* Four faces plus the count, each its own list item. */
		await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
	},
};

/** Translate or reword the count without replacing the component. */
export const CustomRemainingLabel: Story = {
	args: { maxVisible: 3, remainingLabel: (count) => `and ${count} others` },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByLabelText("and 3 others")).toBeVisible();
	},
};

/** Fewer people than maxVisible, so there is no count to show. */
export const FewerThanMaxVisible: Story = {
	args: { people: PEOPLE.slice(0, 3) },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("list", { name: "Attendees" });
		await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
	},
};

export const SinglePerson: Story = {
	args: { people: PEOPLE.slice(0, 1) },
};

/**
 * On a card the ring has to match that surface, not the page — otherwise the
 * cut-out is a visible halo in the wrong colour.
 */
export const OnACard: Story = {
	args: { ringClassName: "ring-card-bg" },
	render: (args) => (
		<Card size="lg">
			<CardTitle headingLevel={3}>Saturday workshop</CardTitle>
			<CardDescription>Six places taken, two left.</CardDescription>
			<AvatarGroup {...args} />
		</Card>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<div key={size} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">size={size}</p>
					<AvatarGroup {...args} size={size} label={`Attendees at ${size}`} />
				</div>
			))}
		</div>
	),
};

export const Radii: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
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
				<div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">radius={radius}</p>
					<AvatarGroup
						{...args}
						radius={radius}
						label={`Attendees with ${radius} corners`}
					/>
				</div>
			))}
		</div>
	),
};

export const Tones: Story = {
	args: { people: PEOPLE.filter((person) => !person.src) },
	render: (args) => (
		<div style={{ display: "grid", gap: "1rem" }}>
			{(
				[
					"auto",
					"primary",
					"secondary",
					"neutral",
					"success",
					"warning",
					"danger",
					"info",
				] as const
			).map((tone) => (
				<div key={tone} style={{ display: "grid", gap: "0.375rem" }}>
					<p className="font-semibold text-muted">tone={tone}</p>
					<AvatarGroup {...args} tone={tone} label={`Attendees in ${tone}`} />
				</div>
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

/** Every visible name is announced — the overlap is decoration, not a cost. */
export const NamesAreAnnounced: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByAltText("Ada Lovelace")).toBeVisible();
		/* Katherine has no image, so her initials carry the name instead. */
		await expect(canvas.getByLabelText("Katherine Johnson")).toBeVisible();
	},
};

/**
 * The circle showing "+2" is announced as "2 more": a plus sign read aloud is
 * punctuation, and the number of people left out is information.
 */
export const RemainingCountIsLabelled: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByLabelText("2 more")).toBeVisible();
	},
};
