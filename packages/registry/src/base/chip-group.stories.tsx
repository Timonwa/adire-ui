import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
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
    label: { control: "text", description: "The group's name above the chips" },
    hideLabel: {
      control: "boolean",
      description: "Hides the label but keeps it as the group's name",
    },
    options: { control: false, description: "The chips, in order" },
    multiple: {
      control: "boolean",
      description: "Lets the reader press several chips at once",
    },
    value: {
      control: false,
      description: "The pressed values, to control the group",
    },
    defaultValue: {
      control: false,
      description: "The values pressed at first",
    },
    onValueChange: {
      control: false,
      description: "Called with the new list of pressed values",
    },
    name: {
      control: "text",
      description: "The name each pressed value submits under",
    },
    variant: {
      control: "inline-radio",
      options: [...CHIP_VARIANTS],
      description: "How a chip looks while it isn't pressed",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The chips and label size",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Every chip's corners",
    },
    disabled: { control: "boolean", description: "Turns off every chip" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A row of chips where pressing one lifts the one pressed before. */
export const Default: Story = {};

/** Each look, with one chip pressed. */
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

/** A chip pressed at first, when you don't keep the value yourself. */
export const Preselected: Story = {
  args: { defaultValue: ["eleko"] },
};

/** Several chips pressed at once, such as filters over a list of cloths. */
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

/** The chips are reached with Tab and pressed with Space or Enter. */
export const KeyboardPresses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: [] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Eleko" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Oniko" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["oniko"]);
  },
};

/** Each pressed chip submits its value under the group's `name`, and a lifted one doesn't. */
export const FormsSendEveryPressedValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  render: function Render(args) {
    const [sent, setSent] = useState<string[]>([]);
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(
            new FormData(event.currentTarget).getAll("patterns").map(String),
          );
        }}
      >
        <ChipGroup
          {...args}
          name="patterns"
          defaultValue={["eleko", "oniko"]}
        />
        <Button type="submit">Send</Button>
        <output>{sent.join(",")}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Oniko" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^eleko$/,
    );
  },
};

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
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

/** In right to left the chips run from the right, so the first sits right of the second. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("button", { name: "Eleko" });
    const second = canvas.getByRole("button", { name: "Oniko" });
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().left,
    );
  },
};
