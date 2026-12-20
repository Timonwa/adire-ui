import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Tabs, type TabsItem } from "@/ui/components/tabs";
import { SIZES, TONES } from "@/lib/utils/scales";

const ITEMS: TabsItem[] = [
	{
		value: "overview",
		label: "Overview",
		content: "Swatches, installs and contrast at a glance.",
	},
	{
		value: "activity",
		label: "Activity",
		content: "Who changed which swatch, and when.",
	},
	{
		value: "settings",
		label: "Settings",
		content: "Rename the palette, manage reviewers, or archive it.",
	},
];

const meta = {
	title: "Components/Disclosure/Tabs",
	component: Tabs,
	args: {
		items: ITEMS,
		label: "Palette sections",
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
			options: [...TONES],
			description: "Color of the selected tab and its indicator",
		},
		size: {
			control: "select",
			options: [...SIZES],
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
		listClassName: {
			control: "text",
			description:
				"Classes for the tab list — pin it, or space it from the panels",
		},
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Panels in one place, with a roving tabindex so the list is one tab stop and the
 * arrows move within it.
 */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("tablist", { name: "Palette sections" });
		await expect(list).toBeVisible();
		await expect(canvas.getAllByRole("tab")).toHaveLength(3);
		await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
			"installs and contrast at a glance",
		);

		await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
		await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
			"Rename the palette",
		);
	},
};

/** "manual" moves focus without selecting — for panels too costly to render on a keystroke. */
export const ManualActivation: Story = {
	args: { activation: "manual" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const [first, second] = canvas.getAllByRole("tab");
		first?.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(second).toHaveFocus();
		await expect(second).toHaveAttribute("aria-selected", "false");
		await userEvent.keyboard("{Enter}");
		await expect(second).toHaveAttribute("aria-selected", "true");
	},
};

/**
 * The caller owns the selected tab, for a choice that has to live in the URL or in
 * state above.
 */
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

/** A column of tabs, for a long list that would wrap horizontally. */
export const Vertical: Story = {
	args: { orientation: "vertical" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const list = canvas.getByRole("tablist");
		await expect(list).toHaveAttribute("aria-orientation", "vertical");
		const [first, second] = canvas.getAllByRole("tab");
		first?.focus();
		await userEvent.keyboard("{ArrowDown}");
		await expect(second).toHaveFocus();
	},
};

/** A tab that cannot be opened stays visible and is skipped by the arrow keys. */
export const WithDisabledTab: Story = {
	args: {
		items: ITEMS.slice(0, 3).map((item, index) =>
			index === 1 ? { ...item, disabled: true } : item,
		),
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("tab", { name: "Activity" })).toBeDisabled();
		/* Arrows skip it rather than landing on a dead stop. */
		canvas.getByRole("tab", { name: "Overview" }).focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();

		/* No hover fill, which would make it look clickable. Checked on the classes:
		   a synthetic hover never matches :hover, so the painted colour proves nothing. */
		await expect(
			canvas.getByRole("tab", { name: "Activity" }).className,
		).not.toMatch(/(^|\s)hover:(?!not-disabled:not-aria-disabled:)/);
	},
};

/** The tabs share the container's width evenly. */
export const FullWidth: Story = {
	args: { fullWidth: true },
};

/** A long list scrolls rather than wrapping, so the row stays one line. */
export const ManyTabs: Story = {
	args: {
		label: "Palette report",
		items: [
			"Swatches",
			"Contrast",
			"Dark mode",
			"Installs",
			"Versions",
			"Reviews",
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

/** The list stays pinned while long panels scroll under it. */
export const StickyList: Story = {
	args: {
		listClassName: "sticky top-0 z-10 bg-bg",
		items: ITEMS.map((item) => ({
			...item,
			content: (
				<div style={{ display: "grid", gap: "1rem", paddingTop: "1rem" }}>
					{Array.from({ length: 12 }, (_, i) => (
						<p key={i}>{item.content}</p>
					))}
				</div>
			),
		})),
	},
	render: (args) => (
		<div style={{ maxHeight: "16rem", overflowY: "auto" }}>
			<Tabs {...args} />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("tablist")).toHaveClass("sticky");
	},
};

/** The colour family of the selected tab and its indicator. */
export const Tones: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{TONES.map((tone) => (
				<Tabs {...args} key={tone} tone={tone} label={`${tone} tabs`} />
			))}
		</div>
	),
};

/** Tab padding and text together. */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem" }}>
			{SIZES.map((size) => (
				<Tabs {...args} key={size} size={size} label={`${size} tabs`} />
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

/** One tab stop for the list; arrows move within it and wrap at the ends. */
export const KeyboardNavigation: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const [first, second, third] = canvas.getAllByRole("tab");
		await expect(first).toHaveAttribute("tabindex", "0");
		await expect(second).toHaveAttribute("tabindex", "-1");

		first?.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(second).toHaveFocus();
		await expect(second).toHaveAttribute("aria-selected", "true");

		await userEvent.keyboard("{End}");
		await expect(third).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(first).toHaveFocus();
	},
};
