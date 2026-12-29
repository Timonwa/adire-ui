import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  CHECKBOX_GROUP_ORIENTATIONS,
  CheckboxGroup,
  type CheckboxGroupOption,
} from "@/ui/base/checkbox-group";
import { SIZES, TONES } from "@/lib/utils/scales";

const DYES: CheckboxGroupOption[] = [
  { value: "indigo", label: "Indigo" },
  { value: "camwood", label: "Camwood" },
  { value: "kola", label: "Kola nut" },
];

const meta = {
  title: "Base/Forms/CheckboxGroup",
  component: CheckboxGroup,
  args: {
    label: "Dyes",
    options: DYES,
    defaultValue: ["indigo"],
    size: "md",
    tone: "primary",
    orientation: "vertical",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The question the checkboxes answer",
    },
    options: { control: false, description: "The checkboxes, in order" },
    value: {
      control: false,
      description: "The ticked values, to control the group",
    },
    defaultValue: { control: false, description: "The values ticked at first" },
    onValueChange: {
      control: false,
      description: "Called with the new list of ticked values",
    },
    description: { control: "text", description: "A hint under the label" },
    error: { control: "text", description: "An error message under the hint" },
    name: {
      control: "text",
      description: "The name every checkbox submits under",
    },
    selectAllLabel: {
      control: "text",
      description: "Adds a box that ticks or clears every option",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of a ticked box",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The boxes and text size",
    },
    orientation: {
      control: "inline-radio",
      options: [...CHECKBOX_GROUP_ORIENTATIONS],
      description: "A column, or a row that wraps",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A fieldset of checkboxes that answer one question, with one ticked at first. */
export const Default: Story = {};

/** A box above the options ticks or clears them all, and shows mixed while some are ticked. */
export const WithSelectAll: Story = {
  args: { selectAllLabel: "All dyes" },
};

/** A hint and an error for the whole group. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "The dyes the cloth goes into, in any order.",
    error: "Choose at least one dye.",
    defaultValue: [],
  },
};

/** A row that wraps, for short options. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** One option the reader can't change, here a dye that's sold out. */
export const WithADisabledOption: Story = {
  args: {
    options: [
      ...DYES,
      { value: "henna", label: "Henna (sold out)", disabled: true },
    ],
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Ticking reports the full list in the options' order, whatever order the reader ticked in. */
export const ReportsTheListInOrder: Story = {
  args: { defaultValue: [] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Dyes" }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Kola nut" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Indigo" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "indigo",
      "kola",
    ]);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Kola nut" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["indigo"]);
  },
};

/** Select-all ticks every changeable box, shows mixed while some are ticked, and leaves a disabled one alone. */
export const SelectAllTicksTheRest: Story = {
  args: {
    selectAllLabel: "All dyes",
    defaultValue: ["indigo"],
    options: [
      ...DYES,
      { value: "henna", label: "Henna (sold out)", disabled: true },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole("checkbox", { name: "All dyes" });
    await expect((all as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(all);
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "indigo",
      "camwood",
      "kola",
    ]);
    await expect(all).toBeChecked();
    await userEvent.click(all);
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
    await expect(
      canvas.getByRole("checkbox", { name: "Henna (sold out)" }),
    ).not.toBeChecked();
  },
};

/** Every ticked box submits its value under the group's `name`. */
export const SubmitsEveryTickedValue: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState<string[]>([]);
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(new FormData(event.currentTarget).getAll("dyes").map(String));
        }}
      >
        <CheckboxGroup
          {...args}
          name="dyes"
          defaultValue={["indigo", "kola"]}
        />
        <Button type="submit">Send</Button>
        <output>{sent.join(",")}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      "indigo,kola",
    );
  },
};

/** In right to left each box sits at the right of its label. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox", { name: "Indigo" });
    const label = within(canvasElement).getByText("Indigo");
    await expect(box.getBoundingClientRect().left).toBeGreaterThan(
      label.getBoundingClientRect().left,
    );
  },
};
