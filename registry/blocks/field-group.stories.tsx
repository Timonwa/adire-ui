import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Input } from "@/components/ui/base/input";
import { Radio, RadioGroup } from "@/components/ui/base/radio";
import { FieldGroup } from "@/components/ui/blocks/field-group";

const meta = {
	title: "Blocks/Forms/FieldGroup",
	component: FieldGroup,
	args: {
		legend: "Delivery address",
		size: "md",
		layout: "stack",
		children: (
			<>
				<Input label="Street" placeholder="12 Marina Road" />
				<Input label="City" placeholder="Lagos" />
			</>
		),
	},
	argTypes: {
		legend: { control: "text" },
		description: { control: "text" },
		error: { control: "text" },
		layout: { control: "inline-radio", options: ["stack", "row", "columns"] },
		minColumnWidth: { control: "text" },
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"],
		},
		children: { control: false },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof FieldGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
	args: { description: "Where the order should be delivered." },
};

/** An error on the group, for a rule that spans its controls rather than one. */
export const WithError: Story = {
	args: { error: "Enter a street and a city." },
};

/** Short fields read better along a line than down a column. */
export const RowLayout: Story = {
	args: {
		legend: "Date of birth",
		layout: "row",
		children: (
			<>
				<Input label="Day" placeholder="04" className="w-20" />
				<Input label="Month" placeholder="08" className="w-20" />
				<Input label="Year" placeholder="1994" className="w-24" />
			</>
		),
	},
};

/** Columns fill the width and drop to fewer as the space narrows. */
export const ColumnsLayout: Story = {
	args: {
		layout: "columns",
		children: (
			<>
				<Input label="Street" placeholder="12 Marina Road" />
				<Input label="City" placeholder="Lagos" />
				<Input label="State" placeholder="Lagos" />
				<Input label="Postcode" placeholder="101241" />
			</>
		),
	},
};

/** Around a radio group, where the legend is the question the options answer. */
export const AroundRadios: Story = {
	args: {
		legend: "Delivery speed",
		description: "Standard arrives in three days.",
		children: (
			/* The legend already names the group, so the radios take an aria-label
			   rather than a second visible one. */
			<RadioGroup aria-label="Delivery speed">
				<Radio value="standard" label="Standard" defaultChecked />
				<Radio value="express" label="Express" />
			</RadioGroup>
		),
	},
};

export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: "1.5rem", maxWidth: "26rem" }}>
			{(["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const).map((size) => (
				<FieldGroup {...args} key={size} size={size} legend={`Size ${size}`}>
					<Input label="Street" placeholder="12 Marina Road" />
				</FieldGroup>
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
 * A real fieldset and legend, which is the only way several controls share one
 * name: the legend is announced with each control inside the group. A heading or a
 * bold paragraph cannot do that, however much it looks the same.
 */
export const LegendNamesTheGroup: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("group", { name: /Delivery address/ }),
		).toBeVisible();
	},
};
