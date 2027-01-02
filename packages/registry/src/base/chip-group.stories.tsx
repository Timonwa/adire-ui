import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CHIP_VARIANTS } from "@/ui/base/chip";
import { ChipGroup, type ChipGroupOption } from "@/ui/base/chip-group";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

const PATTERNS: ChipGroupOption[] = [
  { value: "eleko", label: "Eleko" },
  { value: "oniko", label: "Oniko" },
  { value: "alabere", label: "Alabere" },
  { value: "batik", label: "Batik" },
];

const meta = {
  title: "Base/Forms/ChipGroup",
  component: ChipGroup,
  args: {
    label: "Pattern",
    options: PATTERNS,
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The group's name, shown above the chips and read by screen readers",
    },
    hideLabel: {
      control: "boolean",
      description:
        "Hides the label from view but keeps it as the group's name, for chips a heading nearby already names",
    },
    options: {
      control: false,
      description: "The chips, in order, each with a `value` and a `label`",
    },
    multiple: {
      control: "boolean",
      description:
        "Lets the reader select several chips at once. Without it, selecting a chip clears the one before.",
    },
    value: {
      control: false,
      description: "The selected values, when you keep them in your own state",
    },
    defaultValue: {
      control: false,
      description: "The values selected at first, when you don't pass `value`",
    },
    onValueChange: {
      control: false,
      description:
        "Called with the new list of selected values, whether or not you pass `value`",
    },
    name: {
      control: "text",
      description:
        "The name each selected value is submitted under in a form. Without it, the group submits nothing.",
    },
    variant: {
      control: "inline-radio",
      options: [...CHIP_VARIANTS],
      description:
        "How every chip looks while it isn't selected: `outline` draws a border, and `soft` fills it with a gray tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Sets the size of the chips and the label together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Sets every chip's corners. `full` makes them pills.",
    },
    disabled: {
      control: "boolean",
      description: "Turns off every chip in the group",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A row of chips where selecting one clears the one before. */
export const Default: Story = {};

/** Each look, with one chip selected. */
export const Variants: Story = {
  args: { defaultValue: ["eleko"] },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {CHIP_VARIANTS.map((variant) => (
        <ChipGroup {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <ChipGroup {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <ChipGroup {...args} key={radius} radius={radius} label={radius} />
      ))}
    </div>
  ),
};

/** A chip selected at first, when you don't keep the value yourself. */
export const Preselected: Story = {
  args: { defaultValue: ["eleko"] },
};

/** Several chips selected at once, such as filters over a list of cloths. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["eleko", "batik"] },
};

/** A label hidden from view, for chips a heading nearby already names. */
export const HiddenLabel: Story = {
  args: { hideLabel: true },
};

/** One chip the reader can't press, here a pattern that's sold out. */
export const WithADisabledChip: Story = {
  args: {
    options: [
      ...PATTERNS,
      { value: "adire-oko", label: "Adire oko (sold out)", disabled: true },
    ],
  },
};

/** `className` styles the group, here as one gradient box that holds the chips. The chips keep their own look. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit rounded-2xl border border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-3 [--border:var(--color-violet-500)]",
  },
};

/** Without `multiple`, pressing a chip lifts the one before, and pressing it again lifts it. */
export const ActionsPressingOneLiftsTheOther: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Pattern" }),
    ).toBeInTheDocument();
    const eleko = canvas.getByRole("button", { name: "Eleko" });
    const oniko = canvas.getByRole("button", { name: "Oniko" });
    await expect(eleko).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(oniko);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["oniko"]);
    await expect(oniko).toHaveAttribute("aria-pressed", "true");
    await expect(eleko).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(oniko);
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
    await expect(oniko).toHaveAttribute("aria-pressed", "false");
  },
};

/** With `multiple`, every pressed chip stays pressed, reported in the options' order. */
export const ActionsMultipleReportInOrder: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true, defaultValue: [] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Batik" }));
    await userEvent.click(canvas.getByRole("button", { name: "Eleko" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "eleko",
      "batik",
    ]);
    await expect(canvas.getByRole("button", { name: "Batik" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Batik" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["eleko"]);
  },
};

/** Each pressed chip sends its value under the group's `name`, and a form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <ChipGroup {...args} name="choice" defaultValue={["eleko"]} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const chip = (name: string) => canvas.getByRole("button", { name });
    await userEvent.click(chip("Oniko"));
    await expect(sent()).toEqual(["eleko", "oniko"]);
    await userEvent.click(chip("Eleko"));
    await expect(sent()).toEqual(["oniko"]);
    await expect(chip("Oniko")).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["eleko"]));
    await waitFor(() =>
      expect(chip("Eleko")).toHaveAttribute("aria-pressed", "true"),
    );
    await waitFor(() =>
      expect(chip("Oniko")).toHaveAttribute("aria-pressed", "false"),
    );
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(["eleko"]),
    );
  },
};
