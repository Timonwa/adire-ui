import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Input } from "@/ui/base/input";
import { Radio, RadioGroup } from "@/ui/base/radio";
import {
  FIELDSET_LAYOUTS,
  FIELDSET_VARIANTS,
  Fieldset,
} from "@/ui/composites/fieldset";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/Fieldset",
  component: Fieldset,
  args: {
    legend: "Delivery address",
    children: (
      <>
        <Input label="Street" />
        <Input label="City" />
      </>
    ),
  },
  argTypes: {
    legend: {
      control: "text",
      description:
        "The group's name: the question its controls answer together",
    },
    description: {
      control: "text",
      description:
        "A description under the legend, read with the group through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message for the whole group; sets `aria-invalid` on the fieldset",
    },
    layout: {
      control: "inline-radio",
      options: [...FIELDSET_LAYOUTS],
      description:
        "How the controls are arranged: one under another, side by side, or in equal columns",
    },
    columns: {
      control: "number",
      description:
        "How many columns the `columns` layout has, with fewer on a narrow screen",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELDSET_VARIANTS],
      description: "No frame, or a border with the legend set into it",
    },
    hideLegend: {
      control: "boolean",
      description: "Hides the legend from view but keeps it for screen readers",
    },
    minColumnWidth: {
      control: "text",
      description: "The narrowest a column gets in the `columns` layout",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The legend and helper text size and the gap between controls",
    },
    children: {
      control: false,
      description: "The controls inside the group, each with its own label",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Fieldset>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Several fields under one question. A screen reader reads the question with each field. */
export const Default: Story = {};

/** Each look: no box, or a border with the legend set into its top edge. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {FIELDSET_VARIANTS.map((variant) => (
        <Fieldset {...args} key={variant} variant={variant} legend={variant} />
      ))}
    </div>
  ),
};

/** Each size sets the legend and the lines under it. Each field keeps its own size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "26rem" }}>
      {SIZES.map((size) => (
        <Fieldset {...args} key={size} size={size} legend={size}>
          <Input label="Street" placeholder="12 Marina Road" />
        </Fieldset>
      ))}
    </div>
  ),
};

const ADDRESS_FIELDS = (
  <>
    <Input label="Street" placeholder="12 Marina Road" />
    <Input label="City" placeholder="Lagos" />
    <Input label="State" placeholder="Lagos" />
    <Input label="Postcode" placeholder="101241" />
  </>
);

/** Each layout: `stack` puts the fields one under another, `row` puts them side by side and wraps, and `columns` lines them up in equal columns. */
export const Layouts: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem", maxWidth: "40rem" }}>
      {FIELDSET_LAYOUTS.map((layout) => (
        <Fieldset
          {...args}
          key={layout}
          legend={layout}
          layout={layout}
          columns={2}
        >
          {ADDRESS_FIELDS}
        </Fieldset>
      ))}
    </div>
  ),
};

/** `columns` sets how many columns the `columns` layout has. A narrow screen gets fewer. */
export const Columns: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {[2, 3, 4].map((columns) => (
        <Fieldset
          {...args}
          key={columns}
          legend={`${columns} columns`}
          layout="columns"
          columns={columns}
          minColumnWidth="8rem"
        >
          {ADDRESS_FIELDS}
        </Fieldset>
      ))}
    </div>
  ),
};

/** `minColumnWidth` sets the column width instead, and as many columns as fit go side by side. */
export const ColumnWidths: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem", maxWidth: "40rem" }}>
      {["8rem", "12rem", "20rem"].map((width) => (
        <Fieldset
          {...args}
          key={width}
          legend={width}
          layout="columns"
          minColumnWidth={width}
        >
          {ADDRESS_FIELDS}
        </Fieldset>
      ))}
    </div>
  ),
};

/** The legend hidden on screen and still read, for a group that a heading nearby already names. */
export const HiddenLegend: Story = {
  args: { hideLegend: true },
};

/** A description for the whole group, above its fields. */
export const WithDescription: Story = {
  args: { description: "Where the cloth gets delivered." },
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

/** An error on the group, for a rule about its fields together. */
export const WithError: Story = {
  args: { error: "Enter a street and a city." },
};

/** Turning the group off turns off every field in it. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the legend inside it, here for large gradient text. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-sm **:data-[slot=fieldset-legend]:text-2xl **:data-[slot=fieldset-legend]:bg-linear-to-r **:data-[slot=fieldset-legend]:from-violet-700 **:data-[slot=fieldset-legend]:to-fuchsia-700 **:data-[slot=fieldset-legend]:text-gradient dark:**:data-[slot=fieldset-legend]:from-violet-300 dark:**:data-[slot=fieldset-legend]:to-fuchsia-300",
  },
};

/**
 * A real fieldset and legend, which is the only way several controls share one
 * name: the legend is announced with each control inside the group. A heading or a
 * bold paragraph cannot do that, however much it looks the same.
 */
export const NamesTheGroup: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: /Delivery address/ }),
    ).toBeVisible();
  },
};

/** A description of your own is read first, then the group's own and its error. */
export const NamesKeepYourOwnDescription: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    "aria-describedby": "delivery-note",
    description: "Where the cloth gets delivered.",
    error: "Enter a street and a city.",
  },
  render: (args) => (
    <div>
      <p id="delivery-note" className="mb-2 text-muted text-sm">
        Bolts ship from the Abeokuta market.
      </p>
      <Fieldset {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Delivery address" }),
    ).toHaveAccessibleDescription(
      "Bolts ship from the Abeokuta market. Where the cloth gets delivered. Enter a street and a city.",
    );
  },
};

/** A hidden legend takes no room on screen and still names the group. */
export const NamesTheGroupByAHiddenLegend: Story = {
  ...HiddenLegend,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Still the group's name, though it takes no room on screen. */
    await expect(
      canvas.getByRole("group", { name: /Delivery address/ }),
    ).toBeInTheDocument();
    const legend = canvasElement.querySelector("legend");
    await expect(
      legend?.getBoundingClientRect().height ?? 0,
    ).toBeLessThanOrEqual(1);
  },
};

/** `error={true}` marks the group invalid with no empty message to point at. */
export const StatesErrorWithoutAMessage: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: true },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).not.toHaveAttribute("aria-describedby");
    await expect(within(canvasElement).queryByRole("alert")).toBeNull();
  },
};

/** `disabled` on the group turns off every field inside it. */
export const StatesDisabledReachesEveryField: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const field of canvas.getAllByRole("textbox")) {
      await expect(field).toBeDisabled();
    }
  },
};

/** `columns` gives that many equal columns, and one where the space is too narrow for two. */
export const LayoutColumnsFollowTheNumber: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <>
      {["48rem", "15rem"].map((width) => (
        <div key={width} style={{ width }}>
          <Fieldset {...args} legend={width} layout="columns" columns={3}>
            {ADDRESS_FIELDS}
          </Fieldset>
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = (name: string) =>
      new Set(
        within(canvas.getByRole("group", { name }))
          .getAllByRole("textbox")
          .map((field) => Math.round(field.getBoundingClientRect().top)),
      ).size;
    /* Four fields: three columns take two rows, and one column takes four. */
    await expect(rows("48rem")).toBe(2);
    await expect(rows("15rem")).toBe(4);
  },
};

/** The outline look draws a border around the group, and the plain one draws none. */
export const LayoutOnlyOutlineDrawsABorder: Story = {
  ...Variants,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const border = (name: string) =>
      getComputedStyle(canvas.getByRole("group", { name })).borderTopWidth;
    await expect(border("plain")).toBe("0px");
    await expect(border("outline")).not.toBe("0px");
  },
};
