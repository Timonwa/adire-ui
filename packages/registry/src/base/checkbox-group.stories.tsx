import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  CHECKBOX_GROUP_ORIENTATIONS,
  CheckboxGroup,
  type CheckboxGroupOption,
} from "@/ui/base/checkbox-group";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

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
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The question the checkboxes answer, rendered as the `<legend>`",
    },
    options: {
      control: false,
      description:
        "The checkboxes, in order, each with a `value`, a `label`, and an optional `description` and `disabled`",
    },
    value: {
      control: false,
      description:
        "The ticked values, to control the group. Pair it with `onValueChange`",
    },
    defaultValue: {
      control: false,
      description: "The values ticked at first, when you don't pass `value`",
    },
    onValueChange: {
      control: false,
      description:
        "Called with the new list of ticked values, in the options' order",
    },
    description: {
      control: "text",
      description:
        "A description under the label, read with it by screen readers",
    },
    error: {
      control: "text",
      description:
        "An error message above the options; marks the group invalid",
    },
    name: {
      control: "text",
      description: "The `name` every ticked box submits its value under",
    },
    selectAllLabel: {
      control: "text",
      description:
        "Adds a box above the options that ticks or clears every one, with this text as its label",
    },
    tone: {
      control: "select",
      options: [...BRAND_TONES],
      description: "The color of a ticked box, for every box in the group",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The boxes and the text size together",
    },
    orientation: {
      control: "inline-radio",
      options: [...CHECKBOX_GROUP_ORIENTATIONS],
      description:
        "Lays the checkboxes out in a column, or in a row that wraps",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A question and its checkboxes. */
export const Default: Story = {};

/** Each tone a ticked box can take. */
export const Tones: Story = {
  args: { defaultValue: ["indigo"] },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {BRAND_TONES.map((tone) => (
        <CheckboxGroup {...args} key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

/** Each size sets the boxes and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <CheckboxGroup {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** Options ticked at first, when you don't keep the values yourself. */
export const Preselected: Story = {
  args: { defaultValue: ["indigo"] },
};

/** A row that wraps, for short options. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** A box above the options ticks or clears them all, and shows mixed while some are ticked. */
export const WithSelectAll: Story = {
  args: { selectAllLabel: "All dyes" },
};

/** A description and an error for the whole group. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "The dyes the cloth goes into, in any order.",
    error: "Choose at least one dye.",
    defaultValue: [],
  },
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

/** `className` styles the group, here as one gradient box that holds the checkboxes. The checkboxes keep their own look. The browser draws the group's label across its border, so `float-start` moves it inside. */
export const CustomClasses: Story = {
  args: {
    defaultValue: ["indigo"],
    className:
      "max-w-xs *:data-[slot=checkbox-group-label]:float-start *:data-[slot=checkbox-group-options]:clear-both rounded-2xl border border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-4",
  },
};

/** Ticking reports the full list in the options' order, whatever order the reader ticked in. */
export const ActionsReportTheListInOrder: Story = {
  tags: ["behavior", "!autodocs"],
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
export const ActionsSelectAllTicksTheRest: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <CheckboxGroup
        {...args}
        name="choice"
        selectAllLabel="Every dye"
        defaultValue={["indigo"]}
      />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const box = (name: string) => canvas.getByRole("checkbox", { name });
    await userEvent.click(box("Every dye"));
    await expect(sent()).toEqual(["indigo", "camwood", "kola"]);
    await expect(box("Kola nut")).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["indigo"]));
    await waitFor(() => expect(box("Indigo")).toBeChecked());
    await waitFor(() => expect(box("Kola nut")).not.toBeChecked());
    await waitFor(() => expect(box("Every dye")).toBePartiallyChecked());
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(["indigo"]),
    );
  },
};
