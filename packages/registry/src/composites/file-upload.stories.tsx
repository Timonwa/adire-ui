import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { FileUpload } from "@/ui/composites/file-upload";
import { SIZES } from "@/lib/utils/scales";

/* Chooses files as the browser's picker does: the native setter, then a change event.
   userEvent.upload swaps `files` for a getter, which no browser does. */
function chooseFiles(input: HTMLElement, files: File[]) {
  if (!(input instanceof HTMLInputElement)) throw new Error("not a file input");
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
  fireEvent.change(input);
}

/* Drops files as a drag from the desktop does, with a real DragEvent carrying them. */
function dropFiles(zone: Element, files: File[], type = "drop") {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  zone.dispatchEvent(
    new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      dataTransfer: transfer,
    }),
  );
}

/* A file of a given size, made in the browser, for the stories to add. */
function makeFile(name: string, bytes: number, type: string) {
  return new File([new Uint8Array(bytes)], name, { type });
}

const STARTING_FILES = [makeFile("eleko.jpg", 1000, "image/jpeg")];

const meta = {
  title: "Composites/Forms/FileUpload",
  component: FileUpload,
  args: {
    label: "Photos of the cloth",
    onFilesChange: fn(),
    onReject: fn(),
  },
  argTypes: {
    label: { control: "text", description: "What the files are for" },
    files: { control: false, description: "The chosen files, to control them" },
    defaultFiles: { control: false, description: "The files chosen at first" },
    onFilesChange: {
      control: false,
      description: "Called with the new list of files",
    },
    onReject: {
      control: false,
      description: "Called with the files turned away, and why",
    },
    accept: { control: "text", description: "The kinds of file taken" },
    maxSize: {
      control: "number",
      description: "The largest file taken, in bytes",
    },
    maxFiles: {
      control: "number",
      description: "How many files may be chosen",
    },
    multiple: {
      control: "boolean",
      description: "Lets the reader choose several",
    },
    description: { control: "text", description: "A hint under the drop zone" },
    error: { control: "text", description: "An error message under the hint" },
    locale: { control: "text", description: "The locale for file sizes" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The text and spacing",
    },
    labels: {
      control: false,
      description: "The words the field shows and reads",
    },
    disabled: { control: "boolean", description: "Turns the field off" },
    name: { control: "text", description: "The name the files submit under" },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "28rem" }}>{Story()}</div>],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A box to drop files on, with a button that opens the file picker. */
export const Default: Story = {};

/** Each size sets the box and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <FileUpload {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** Photos only, up to three, each under a size. Say the limits in the description. */
export const WithLimits: Story = {
  args: {
    accept: "image/*",
    maxSize: 5_000_000,
    multiple: true,
    maxFiles: 3,
    description: "Up to three photos, 5 MB each.",
    locale: "en-US",
  },
};

/** Two files already chosen, each with its size and a remove button. */
export const WithFiles: Story = {
  args: {
    defaultFiles: [
      makeFile("eleko-front.jpg", 1_240_000, "image/jpeg"),
      makeFile("eleko-detail.jpg", 860_000, "image/jpeg"),
    ],
  },
};

/** An error under the drop zone. */
export const WithError: Story = {
  args: { error: "Add at least one photo." },
};

/** A box that takes no files. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    /* Nothing can be dropped here, so the zone doesn't ask for it. */
    await expect(within(canvasElement).queryByText(/drop/)).toBeNull();
  },
};

/**
 * `className` styles the drop box, here with a gradient and rounder corners, and `wrapperClassName` everything around it: the
 * label, the hints and the list.
 */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 py-12",
    wrapperClassName: "max-w-sm",
  },
};

/** Choosing files adds them to the list; one too large and one of the wrong kind are turned away, said aloud. */
export const ActionsCheckEachFile: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithLimits.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(/Photos of the cloth/);
    await expect(input).toHaveAttribute("type", "file");
    chooseFiles(input, [
      makeFile("oniko.png", 200_000, "image/png"),
      makeFile("huge.png", 6_000_000, "image/png"),
      makeFile("notes.pdf", 1_000, "application/pdf"),
    ]);
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "oniko.png" }),
    ]);
    await expect(args.onReject).toHaveBeenCalledWith([
      expect.objectContaining({ reason: "size" }),
      expect.objectContaining({ reason: "type" }),
    ]);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("huge.png is larger than 5 MB.");
    await expect(status).toHaveTextContent(
      "notes.pdf isn't a file type this takes.",
    );
    await expect(canvas.getByText("oniko.png")).toBeInTheDocument();
    await expect(
      canvas.queryByText("huge.png", { selector: "li *" }),
    ).toBeNull();
  },
};

/** Files past `maxFiles` are turned away, and a file's remove button takes it off. */
export const ActionsLimitAndRemoveFiles: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithLimits.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(/Photos of the cloth/);
    chooseFiles(input, [
      makeFile("a.png", 10, "image/png"),
      makeFile("b.png", 10, "image/png"),
      makeFile("c.png", 10, "image/png"),
      makeFile("d.png", 10, "image/png"),
    ]);
    await expect(args.onReject).toHaveBeenCalledWith([
      expect.objectContaining({ reason: "count" }),
    ]);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: "Remove b.png" }));
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "a.png" }),
      expect.objectContaining({ name: "c.png" }),
    ]);
    await expect(input).toHaveFocus();
  },
};

/** A drop adds files, and the zone marks itself while a file is dragged over it. */
export const ActionsDropAddsFiles: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const zone = canvasElement.querySelector(
      '[data-slot="file-upload"]',
    ) as HTMLElement;
    const olokun = makeFile("olokun.jpg", 1000, "image/jpeg");
    dropFiles(zone, [olokun], "dragenter");
    await waitFor(() => expect(zone).toHaveAttribute("data-dragging"));
    dropFiles(zone, [olokun]);
    await waitFor(() => expect(zone).not.toHaveAttribute("data-dragging"));
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "olokun.jpg" }),
    ]);
  },
};

/** A turned-off field takes no drop, and doesn't mark itself while a file is over it. */
export const StatesDisabledTakesNoDrop: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const zone = canvasElement.querySelector(
      '[data-slot="file-upload"]',
    ) as HTMLElement;
    const olokun = makeFile("olokun.jpg", 1000, "image/jpeg");
    dropFiles(zone, [olokun], "dragenter");
    dropFiles(zone, [olokun]);
    await expect(zone).not.toHaveAttribute("data-dragging");
    await expect(args.onFilesChange).not.toHaveBeenCalled();
  },
};

/** A form submits the chosen files from the native input, dropped ones included. */
export const FormsSendTheFiles: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem" }}
        onSubmit={(event) => {
          event.preventDefault();
          const files = new FormData(event.currentTarget).getAll("photos");
          setSent(
            files
              .map((file) => (file instanceof File ? file.name : ""))
              .join(","),
          );
        }}
      >
        <FileUpload {...args} name="photos" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const zone = canvasElement.querySelector(
      '[data-slot="file-upload"]',
    ) as HTMLElement;
    dropFiles(zone, [makeFile("alabere.jpg", 1000, "image/jpeg")]);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(canvasElement.querySelector("output")).toHaveTextContent(
        /^alabere\.jpg$/,
      ),
    );
  },
};

/** A file that was turned away isn't sent, and the files already chosen still are. */
export const FormsLeaveOutARefusedFile: Story = {
  tags: ["behavior", "!autodocs"],
  args: { accept: "image/*" },
  render: FormsSendTheFiles.render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input =
      canvas.getByLabelText<HTMLInputElement>(/Photos of the cloth/);
    const names = () => Array.from(input.files ?? []).map((file) => file.name);
    const notes = makeFile("notes.pdf", 1000, "application/pdf");
    chooseFiles(input, [notes]);
    await expect(args.onReject).toHaveBeenCalledOnce();
    await expect(names()).toEqual([]);
    chooseFiles(input, [makeFile("eleko.jpg", 1000, "image/jpeg")]);
    await waitFor(() => expect(names()).toEqual(["eleko.jpg"]));
    chooseFiles(input, [notes]);
    await expect(names()).toEqual(["eleko.jpg"]);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^eleko\.jpg$/,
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
      <FileUpload {...args} name="choice" defaultFiles={STARTING_FILES} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input =
      canvas.getByLabelText<HTMLInputElement>(/Photos of the cloth/);
    const names = () =>
      [
        Array.from(input.files ?? []).map((file) => file.name),
        canvas.getAllByRole("listitem").map((item) => item.textContent),
      ].join();
    const start = names();
    await expect(start).toContain("eleko.jpg");
    /* Reset with nothing changed: the browser empties the input, so it's filled again. */
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(names()).toBe(start));
    await expect(args.onFilesChange).not.toHaveBeenCalled();
    chooseFiles(input, [makeFile("olokun.jpg", 1000, "image/jpeg")]);
    await waitFor(() => expect(names()).toContain("olokun.jpg"));
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(names()).toBe(start));
    await waitFor(() =>
      expect(args.onFilesChange).toHaveBeenLastCalledWith(STARTING_FILES),
    );
  },
};

/** In right to left a file's name starts at the right and its remove button sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { defaultFiles: [makeFile("eleko.jpg", 1000, "image/jpeg")] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByText("eleko.jpg");
    const remove = canvas.getByRole("button", { name: "Remove eleko.jpg" });
    await expect(name.getBoundingClientRect().left).toBeGreaterThan(
      remove.getBoundingClientRect().left,
    );
  },
};
