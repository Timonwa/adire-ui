import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Tabs, type TabsItem } from "@/components/ui/blocks/tabs";

const ITEMS: TabsItem[] = [
	{
		value: "overview",
		label: "Overview",
		content: "Everything at a glance: usage, spend, and open issues.",
	},
	{
		value: "activity",
		label: "Activity",
		content: "A running log of who changed what, and when.",
	},
	{
		value: "settings",
		label: "Settings",
		content: "Rename the workspace, manage members, or delete it.",
	},
];

const meta = {
	title: "Blocks/Disclosure/Tabs",
	component: Tabs,
	args: {
		items: ITEMS,
		label: "Workspace sections",
		tone: "primary",
		size: "md",
		orientation: "horizontal",
		activation: "automatic",
		fullWidth: false,
	},
	argTypes: {
		items: { control: "object" },
		label: {
			control: "text",
			description: "Accessible name for the tab list",
		},
		defaultValue: { control: "text", description: "Uncontrolled starting tab" },
		value: { control: false, description: "Controlled — pair with onChange" },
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
			description: "Color of the selected tab and its indicator",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
			description: "Tab padding and text size",
		},
		orientation: {
			control: "inline-radio",
			options: ["horizontal", "vertical"],
			description: "Which edge carries the indicator, and which arrows move",
		},
		activation: {
			control: "inline-radio",
			options: ["automatic", "manual"],
			description: "Whether arrow keys select, or only move focus",
		},
		fullWidth: { control: "boolean" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("tablist", { name: "Workspace sections" });
		await expect(list).toBeVisible();
		await expect(canvas.getAllByRole("tab")).toHaveLength(3);
		await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
			"Everything at a glance",
		);

		await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
		await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
			"Rename the workspace",
		);
	},
};

/** Every panel stays mounted, so `aria-controls` resolves and typing survives a switch. */
export const PanelsStayMounted: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const tab = canvas.getByRole("tab", { name: "Overview" });
		const panelId = tab.getAttribute("aria-controls");
		await expect(panelId).toBeTruthy();
		await expect(document.getElementById(panelId as string)).toBeTruthy();

		await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
		/* Only one panel is exposed at a time, but all three are in the DOM. */
		await expect(canvas.getAllByRole("tabpanel")).toHaveLength(1);
		await expect(document.getElementById(panelId as string)).toBeTruthy();
	},
};

/** "manual" moves focus without selecting — for panels too costly to render on a keystroke. */
export const ManualActivation: Story = {
	args: { activation: "manual" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const [first, second] = canvas.getAllByRole("tab");
		first.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(second).toHaveFocus();
		await expect(second).toHaveAttribute("aria-selected", "false");
		await userEvent.keyboard("{Enter}");
		await expect(second).toHaveAttribute("aria-selected", "true");
	},
};

export const Controlled: Story = {
	args: { onChange: fn() },
	render: function Render(args) {
		const [value, setValue] = useState("activity");
		return (
			<Tabs
				{...args}
				value={value}
				onChange={(next) => {
					setValue(next);
					args.onChange?.(next);
				}}
			/>
		);
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
		await expect(args.onChange).toHaveBeenCalledWith("settings");
	},
};

export const Vertical: Story = {
	args: { orientation: "vertical" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("tablist");
		await expect(list).toHaveAttribute("aria-orientation", "vertical");
		const [first, second] = canvas.getAllByRole("tab");
		first.focus();
		await userEvent.keyboard("{ArrowDown}");
		await expect(second).toHaveFocus();
	},
};

export const WithDisabledTab: Story = {
	args: {
		items: [ITEMS[0], { ...ITEMS[1], disabled: true }, ITEMS[2]],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("tab", { name: "Activity" })).toBeDisabled();
		/* Arrows skip it rather than landing on a dead stop. */
		canvas.getByRole("tab", { name: "Overview" }).focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();
	},
};

export const FullWidth: Story = {
	args: { fullWidth: true },
};

export const ManyTabs: Story = {
	args: {
		label: "Report sections",
		items: [
			"Summary",
			"Traffic",
			"Conversions",
			"Revenue",
			"Retention",
			"Cohorts",
			"Exports",
		].map((name) => ({
			value: name.toLowerCase(),
			label: name,
			content: `${name} panel.`,
		})),
	},
	render: (args) => (
		<div style={{ maxWidth: "26rem" }}>
			<Tabs {...args} />
		</div>
	),
};

export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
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
				<Tabs {...args} key={tone} tone={tone} label={`${tone} tabs`} />
			))}
		</div>
	),
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<Tabs {...args} key={size} size={size} label={`${size} tabs`} />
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

/** One tab stop for the list; arrows move within it and wrap at the ends. */
export const KeyboardNavigation: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const [first, second, third] = canvas.getAllByRole("tab");
		await expect(first).toHaveAttribute("tabindex", "0");
		await expect(second).toHaveAttribute("tabindex", "-1");

		first.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(second).toHaveFocus();
		await expect(second).toHaveAttribute("aria-selected", "true");

		await userEvent.keyboard("{End}");
		await expect(third).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(first).toHaveFocus();
	},
};
