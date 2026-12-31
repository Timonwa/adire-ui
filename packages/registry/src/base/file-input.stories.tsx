import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { FileInput } from "@/ui/base/file-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

/* Chooses files as the browser's picker does: the native setter, then a change event. */
function chooseFiles(input: HTMLElement, names: string[]) {
  if (!(input instanceof HTMLInputElement)) throw new Error("not a file input");
  const transfer = new DataTransfer();
  for (const name of names)
    transfer.items.add(new File(["cloth"], name, { type: "image/jpeg" }));
  input.files = transfer.files;
  fireEvent.change(input);
}

const meta = {
  title: "Base/Forms/FileInput",
  component: FileInput,
  args: {
    label: "Photo of the cloth",
    onFilesChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the field",
    },
    description: {
      control: "text",
      description: "A description under the field",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    accept: {
      control: "text",
      description: "The kinds of file the picker offers",
    },
    multiple: {
      control: "boolean",
      description: "Lets the reader choose several files at once",
    },
    onFilesChange: {
      control: false,
      description: "Called with the chosen files",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The field's height and text",
    },
    disabled: { control: "boolean", description: "Turns the field off" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof FileInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A field that opens the browser's own file picker and shows the name of the file chosen. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <FileInput {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size matches the height of an Input at the same step, so the two line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <FileInput {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** A description under the field that says which files to choose. */
export const WithDescription: Story = {
  args: { accept: "image/*", description: "A JPG or PNG, up to 5 MB." },
};

/** Several files at once. The browser shows how many were chosen. */
export const Multiple: Story = {
  args: { label: "Photos of the cloth", multiple: true },
};

/** A field with no label on screen, named through `aria-label`. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Photo of the border" },
};

/** An error under the field, which marks it invalid. */
export const WithError: Story = {
  args: { error: "Add a photo of the cloth." },
};

/** A field that takes no files. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the field, its button through `file:` classes, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "h-12 rounded-full border-violet-500 bg-linear-to-r from-violet-500/15 to-fuchsia-500/15 text-text file:bg-violet-700 file:text-white hover:file:bg-violet-800",
    wrapperClassName:
      "rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-5",
  },
};

/** The error reaches the field as its description, and marks it invalid. */
export const NamesTheError: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: "Add a photo of the cloth." },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Photo of the cloth");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(
      "Add a photo of the cloth.",
    );
  },
};

/** With no label on screen, `aria-label` names the field. */
export const NamesTheFieldWithoutALabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText("Photo of the border"),
    ).toBeVisible();
  },
};

/** The field is a native file input, and reports the files as a list. */
export const ActionsReportTheFiles: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Photo of the cloth");
    await expect(field).toHaveAttribute("type", "file");
    await expect(args.onFilesChange).not.toHaveBeenCalled();
    chooseFiles(field, ["eleko.jpg"]);
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "eleko.jpg" }),
    ]);
    chooseFiles(field, []);
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([]);
  },
};

/** Tab reaches the field. The browser's own picker opens outside the page, so its keys are checked by hand. */
export const KeyboardReachesTheField: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Photo of the cloth");
    await expect(field).not.toHaveFocus();
    await userEvent.tab();
    await expect(field).toHaveFocus();
  },
};

/** The file submits under the field's `name`, and a disabled field's is left out. */
export const FormsSendTheFile: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const cloth = data.get("cloth");
          setSent(
            `${cloth instanceof File ? cloth.name : ""}, ${data.has("border")}`,
          );
        }}
      >
        <FileInput {...args} name="cloth" />
        <FileInput {...args} label="Border" name="border" disabled />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    chooseFiles(canvas.getByLabelText("Photo of the cloth"), ["eleko.jpg"]);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      "eleko.jpg, false",
    );
  },
};

/** Each size is taller than the one before it. */
export const LayoutGrowsWithEachSize: Story = {
  ...Sizes,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heights = SIZES.map((size) => canvas.getByLabelText(size)).map(
      (field) => field.offsetHeight,
    );
    await expect(heights).toEqual([...heights].sort((a, b) => a - b));
    await expect(new Set(heights).size).toBe(SIZES.length);
  },
};
