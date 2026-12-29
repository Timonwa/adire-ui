import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { CHIP_VARIANTS } from "@/ui/base/chip";
import { ChipGroup, type ChipGroupOption } from "@/ui/base/chip-group";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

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
    defaultValue: ["eleko"],
    multiple: false,
    size: "md",
    tone: "primary",
    variant: "outline",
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
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of a pressed chip",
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

/** A row of chips where pressing one lifts the one pressed before, with one pressed at first. */
export const Default: Story = {};

/** Several chips pressed at once, such as filters over a list of cloths. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["eleko", "batik"] },
};

/** The soft look, tinted while not pressed. */
export const Soft: Story = {
  args: { variant: "soft" },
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Without `multiple`, pressing a chip lifts the one before, and pressing it again lifts it. */
export const PressingOneLiftsTheOther: Story = {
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
export const MultipleReportsInOrder: Story = {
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

/** Each pressed chip submits its value under the group's `name`, and a lifted one doesn't. */
export const SubmitsEveryPressedValue: Story = {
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

/** The chips are reached with Tab and pressed with Space or Enter. */
export const PressesFromTheKeyboard: Story = {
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

/** In right to left the chips run from the right, so the first sits right of the second. */
export const RightToLeft: Story = {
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
