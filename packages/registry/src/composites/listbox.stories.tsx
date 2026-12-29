import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentType, type ReactNode } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Listbox, type ListboxBaseProps } from "@/ui/composites/listbox";
import type { SelectOption, SelectOptionGroup } from "@/lib/utils/scales";
import { SIZES } from "@/lib/utils/scales";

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

const meta = {
  title: "Composites/Forms/Listbox",
  component: Listbox as ComponentType<ListboxStoryArgs>,
  args: {
    label: "Market",
    options: MARKETS,
    size: "md",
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
    description: { control: "text", description: "A hint under the list" },
    error: { control: "text", description: "An error message under the hint" },
    name: {
      control: "text",
      description: "The name each chosen value submits under",
    },
    disabled: { control: "boolean", description: "Turns the list off" },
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
export const Default: Story = {
  args: { defaultValue: "itoku" },
};

/** Several markets chosen at once. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["oje", "bodija"] },
};

/** Options under group headings. */
export const Groups: Story = {
  args: { options: GROUPED },
};

/** A hint and an error under the list. */
export const WithAnError: Story = {
  args: {
    description: "The market the cloth ships from.",
    error: "Choose a market.",
  },
};

/** A list the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "oje" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** One Tab stop: focus starts on the chosen option, the arrows skip a disabled one, and Space chooses. */
export const KeysMoveAndChoose: Story = {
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

/** With `multiple`, each option toggles, and the list is reported in the options' order. */
export const MultipleTogglesInOrder: Story = {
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

/** Typing a letter moves to the first option that starts with it. */
export const TypingFindsAnOption: Story = {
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

/** Each chosen value submits under `name`. */
export const SubmitsTheChoice: Story = {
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

/** In right to left the labels start at the right and the check sits at the left. */
export const RightToLeft: Story = {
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
