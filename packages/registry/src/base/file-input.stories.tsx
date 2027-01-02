import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, within } from "storybook/test";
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
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it by screen readers",
    },
    error: {
      control: "text",
      description:
        "An error message under the description, which sets `aria-invalid` and the danger border",
    },
    accept: {
      control: "text",
      description:
        "The kinds of file the browser's picker offers, such as `image/*`. A reader can still choose another kind",
    },
    multiple: {
      control: "boolean",
      description: "Lets the reader choose several files at once",
    },
    onFilesChange: {
      control: false,
      description:
        "Called with the chosen files as an array, or an empty one when they're cleared",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The height, padding, and text size together, matching Input's height at the same step",
    },
    disabled: {
      control: "boolean",
      description:
        "Dims the field, takes it out of the Tab order, and leaves it out of the form",
    },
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
