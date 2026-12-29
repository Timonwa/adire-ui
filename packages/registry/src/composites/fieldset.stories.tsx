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
    legend: {
      control: "text",
      description:
        "The group's name: the question its controls answer together",
    },
    description: {
      control: "text",
      description:
        "A hint under the legend, read with the group through `aria-describedby`",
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
        "How the controls are arranged: down, along a wrapping line, or in a grid",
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
      description:
        "The narrowest a column gets in the `columns` layout before one drops",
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

/**
 * A fieldset and legend, which is how a screen reader learns that several controls are
 * one question.
 */
export const Default: Story = {};

/** A border around the group, with the legend set into its top edge. */
export const Outline: Story = {
  args: { variant: "outline" },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group");
    /* A frame in every pass but forced colors, where borders keep the system color. */
    await expect(getComputedStyle(group).borderTopStyle).toBe("solid");
  },
};

/** The legend hidden from view, for a group a heading nearby already names. */
export const HiddenLegend: Story = {
  args: { hideLegend: true },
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

/** Guidance for the whole group, above the controls. */
export const WithDescription: Story = {
  args: { description: "Where the palette gets published." },
};

/** An error on the group, for a rule that spans its controls rather than one. */
export const WithError: Story = {
  args: { error: "Enter a street and a city." },
};

/**
 * A describedby of the app's own is kept and read first, then the group's description
 * and error.
 */
export const WithItsOwnDescribedBy: Story = {
  args: {
    "aria-describedby": "delivery-note",
    description: "Where the palette gets published.",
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
      "Bolts ship from the Abeokuta market. Where the palette gets published. Enter a street and a city.",
    );
  },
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

/**
 * A disabled fieldset disables every control inside it, with one attribute instead of
 * one per field.
 */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const field of canvas.getAllByRole("textbox")) {
      await expect(field).toBeDisabled();
    }
  },
};

/** The legend and helper text; each control keeps its own size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "26rem" }}>
      {SIZES.map((size) => (
        <Fieldset {...args} key={size} size={size} legend={`Size ${size}`}>
          <Input label="Street" placeholder="12 Marina Road" />
        </Fieldset>
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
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

/** `error={true}` marks the group invalid with no empty message to point at. */
export const ErrorWithoutAMessage: Story = {
  args: { error: true },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole("group");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).not.toHaveAttribute("aria-describedby");
    await expect(within(canvasElement).queryByRole("alert")).toBeNull();
  },
};

/** In right to left the legend and the field labels start at the group's right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const right = canvas
      .getByRole("group", { name: "Delivery address" })
      .getBoundingClientRect().right;
    for (const text of ["Delivery address", "Street", "City"]) {
      const range = document.createRange();
      range.selectNodeContents(canvas.getByText(text));
      await expect(range.getBoundingClientRect().right).toBeCloseTo(right, 0);
    }
  },
};
