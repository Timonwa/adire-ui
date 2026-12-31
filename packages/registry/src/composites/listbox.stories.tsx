import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentType, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  Listbox,
  type ListboxBaseProps,
  type ListboxProps,
} from "@/ui/composites/listbox";
import type { SelectOption, SelectOptionGroup } from "@/lib/utils/scales";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const MARKETS: SelectOption[] = [
  { value: "oje", label: "Oje" },
  { value: "itoku", label: "Itoku" },
  { value: "bodija", label: "Bodija" },
  { value: "balogun", label: "Balogun", description: "Lagos, weekdays only" },
  { value: "kurmi", label: "Kurmi", disabled: true },
];

const GROUPED: SelectOptionGroup[] = [
  {
    label: "Ibadan",
    options: [
      { value: "oje", label: "Oje" },
      { value: "bodija", label: "Bodija" },
    ],
  },
  {
    label: "Abeokuta",
    options: [
      { value: "itoku", label: "Itoku" },
      { value: "kuto", label: "Kuto" },
    ],
  },
];

/* As the controls panel sees the props: `multiple` and the value's shape set together. */
type ListboxStoryArgs = ListboxBaseProps & {
  label?: ReactNode;
  "aria-label"?: string;
  multiple?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
};

/* The props type splits on `multiple`, but Storybook's args carry both halves, so a story
   that spreads them picks one first. */
type ChooseOne = Extract<ListboxProps, { multiple?: false }>;

const meta = {
  title: "Composites/Forms/Listbox",
  component: Listbox as ComponentType<ListboxStoryArgs>,
  args: {
    label: "Market",
    options: MARKETS,
    onValueChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "The visible label above the list" },
    options: { control: false, description: "The options, in order" },
    multiple: {
      control: "boolean",
      description: "Lets the reader choose several options",
    },
    value: {
      control: false,
      description: "The chosen value or values, to control the list",
    },
    defaultValue: {
      control: false,
      description: "The value or values chosen at first",
    },
    onValueChange: {
      control: false,
      description: "Called with the chosen value, or the list of them",
    },
    description: {
      control: "text",
      description: "A description under the list",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    name: {
      control: "text",
      description: "The name each chosen value submits under",
    },
    disabled: { control: "boolean", description: "Turns the list off" },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The options' padding and text",
    },
    maxHeight: { control: "text", description: "The tallest the list may get" },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "18rem" }}>{Story()}</div>],
} satisfies Meta<ListboxStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A list of markets shown in place, where the reader chooses one. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <Listbox
          {...(args as ChooseOne)}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the options' padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <Listbox {...(args as ChooseOne)} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** `defaultValue` chooses the first answer. */
export const Preselected: Story = {
  args: { defaultValue: "itoku" },
};

/** Several markets chosen at once. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["oje", "bodija"] },
};

/** Options under group headings. */
export const WithGroups: Story = {
  args: { options: GROUPED },
};

/** `maxHeight` sets how tall the list may get before it scrolls. */
export const CustomListHeight: Story = {
  args: { maxHeight: "8rem" },
};

/** A description and an error under the list. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "The market the cloth ships from.",
    error: "Choose a market.",
  },
};

/** A list the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "oje" },
};

/** `className` styles the list, here with a gradient and rounder corners, short enough to scroll. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-h-40 rounded-3xl border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** With `multiple`, each option toggles, and the list is reported in the options' order. */
export const ActionsMultipleTogglesInOrder: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
    await userEvent.click(canvas.getByRole("option", { name: "Bodija" }));
    await userEvent.click(canvas.getByRole("option", { name: "Oje" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "oje",
      "bodija",
    ]);
    await userEvent.click(canvas.getByRole("option", { name: "Bodija" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["oje"]);
    await userEvent.click(canvas.getByRole("option", { name: "Kurmi" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["oje"]);
  },
};

/** Choosing the same option again reports nothing new, and a disabled one can't be chosen. */
export const ActionsReportOnlyAChange: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "oje" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("option", { name: "Oje" }));
    await userEvent.click(canvas.getByRole("option", { name: "Kurmi" }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("option", { name: "Itoku" }));
    await expect(args.onValueChange).toHaveBeenCalledOnce();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("itoku");
  },
};

/** One Tab stop: focus starts on the chosen option, the arrows skip a disabled one, and Space chooses. */
export const KeyboardMovesAndChooses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "itoku" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("listbox", { name: "Market" });
    await userEvent.tab();
    await expect(list).toHaveFocus();
    await expect(list).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Itoku" }).id,
    );
    await userEvent.keyboard("{End}");
    /* End lands on Balogun, the last option the reader can choose. */
    await expect(list).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: /Balogun/ }).id,
    );
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard(" ");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("balogun");
    await expect(canvas.getByRole("option", { name: "Itoku" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  },
};

/** Typing a letter moves to the first option that starts with it. */
export const KeyboardTypingFindsAnOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("listbox");
    await userEvent.tab();
    await userEvent.keyboard("b");
    await expect(list).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Bodija" }).id,
    );
  },
};

/** Turned off, the list leaves the Tab order and neither a press nor a key chooses. */
export const StatesDisabledChoosesNothing: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Disabled.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("listbox", { name: "Market" });
    await expect(list).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await expect(list).not.toHaveFocus();
    list.focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await userEvent.click(canvas.getByRole("option", { name: "Itoku" }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole("option", { name: "Oje" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

/** Each chosen value submits under `name`. */
export const FormsSendTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(
            new FormData(event.currentTarget).getAll("markets").join(","),
          );
        }}
      >
        <Listbox
          label="Markets"
          options={MARKETS}
          multiple
          name="markets"
          defaultValue={["oje", "itoku"]}
          onValueChange={args.onValueChange}
        />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("option", { name: "Itoku" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^oje$/,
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
      <Listbox {...(args as ChooseOne)} name="choice" defaultValue="oje" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const option = (name: string) => canvas.getByRole("option", { name });
    await userEvent.click(option("Itoku"));
    await expect(sent()).toEqual(["itoku"]);
    await expect(option("Itoku")).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["oje"]));
    await waitFor(() =>
      expect(option("Oje")).toHaveAttribute("aria-selected", "true"),
    );
    await waitFor(() =>
      expect(option("Itoku")).toHaveAttribute("aria-selected", "false"),
    );
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith("oje"),
    );
  },
};

/** In right to left the labels start at the right and the check sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { defaultValue: "oje" },
  play: async ({ canvasElement }) => {
    const option = within(canvasElement).getByRole("option", { name: "Oje" });
    const label = option.querySelector('[data-slot="listbox-option-label"]');
    const check = option.querySelector(
      '[data-slot="listbox-option-indicator"]',
    );
    await expect(label?.getBoundingClientRect().left ?? 0).toBeGreaterThan(
      check?.getBoundingClientRect().left ?? 0,
    );
  },
};
