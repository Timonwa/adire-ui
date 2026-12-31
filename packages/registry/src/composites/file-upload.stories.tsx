import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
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
    minSize: {
      control: "number",
      description: "The smallest file taken, in bytes",
    },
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
    icon: {
      control: false,
      description: "The icon at the top of the area, or false for none",
    },
    description: {
      control: "text",
      description: "A description under the drop area",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    locale: { control: "text", description: "The locale for file sizes" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The icon, text and spacing",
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

const inputRef = createRef<HTMLInputElement>();

/** An area to drop a file on. Pressing it anywhere opens the file picker. */
export const Default: Story = {};

/** Each size sets the icon, the text and the space around them together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <FileUpload {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** Photos and PDFs, up to three, each within a smallest and a largest size. The area says so itself. */
export const WithLimits: Story = {
  args: {
    accept: ".jpg,.png,.pdf",
    minSize: 10_000,
    maxSize: 5_000_000,
    multiple: true,
    maxFiles: 3,
    locale: "en-US",
  },
};

/** A description under the area. The area already says which files it takes, so say something else here. */
export const WithDescription: Story = {
  args: { description: "Take the photo in daylight, so the blue shows true." },
};

/** Your own icon or logo at the top, here a photo for an area that takes only photos. */
export const WithIcon: Story = {
  args: {
    accept: "image/*",
    maxSize: 5_000_000,
    locale: "en-US",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
      </svg>
    ),
  },
};

/** Two files already chosen, each with its size and a remove button. */
export const WithFiles: Story = {
  args: {
    multiple: true,
    defaultFiles: [
      makeFile("eleko-front.jpg", 1_240_000, "image/jpeg"),
      makeFile("eleko-detail.jpg", 860_000, "image/jpeg"),
    ],
  },
};

/** An error under the drop area. */
export const WithError: Story = {
  args: { error: "Add a photo of the cloth." },
};

/** An area that takes no files. */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * `className` styles the drop area, its icon included, and `wrapperClassName` the box
 * around it: the label, the lines under it and the list.
 */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 py-12 **:data-[slot=file-upload-choose]:text-text **:data-[slot=icon-tile]:bg-linear-to-r **:data-[slot=icon-tile]:from-violet-700 **:data-[slot=icon-tile]:to-fuchsia-700 **:data-[slot=icon-tile]:text-white",
    wrapperClassName:
      "rounded-[2rem] bg-linear-to-r from-violet-500/15 to-fuchsia-500/15 p-5",
  },
};

/** Choosing files adds them to the list; the rest are turned away, said aloud. */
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
      makeFile("tiny.png", 1_000, "image/png"),
      makeFile("notes.txt", 20_000, "text/plain"),
    ]);
    await expect(args.onFilesChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "oniko.png" }),
    ]);
    await expect(args.onReject).toHaveBeenCalledWith([
      expect.objectContaining({ reason: "too-large" }),
      expect.objectContaining({ reason: "too-small" }),
      expect.objectContaining({ reason: "type" }),
    ]);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("huge.png is larger than 5 MB.");
    await expect(status).toHaveTextContent(
      "notes.txt isn't a file type this takes.",
    );
    await expect(status).toHaveTextContent("tiny.png is smaller than 10 kB.");
    await expect(input).toHaveAccessibleDescription(
      expect.stringContaining(
        "JPG, PNG or PDF from 10 kB to 5 MB each, 3 files at most",
      ),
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
      makeFile("a.png", 20_000, "image/png"),
      makeFile("b.png", 20_000, "image/png"),
      makeFile("c.png", 20_000, "image/png"),
      makeFile("d.png", 20_000, "image/png"),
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

/** Pressing anywhere in the area opens the file picker, and pressing outside it doesn't. */
export const ActionsPressAnywhereToChoose: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const input =
      within(canvasElement).getByLabelText<HTMLInputElement>(
        /Photos of the cloth/,
      );
    const opened = fn();
    /* Stopped, so no real file picker opens over the test. */
    input.addEventListener("click", (event) => {
      event.preventDefault();
      opened();
    });
    const area = canvasElement.querySelector('[data-slot="file-upload"]');
    const icon = canvasElement.querySelector('[data-slot="icon-tile"]');
    const label = canvasElement.querySelector(
      '[data-slot="file-upload-label"]',
    );
    if (!area || !icon || !label) throw new Error("a part is missing");
    await userEvent.click(label);
    await expect(opened).not.toHaveBeenCalled();
    await userEvent.click(area);
    await expect(opened).toHaveBeenCalledTimes(1);
    await userEvent.click(icon);
    await expect(opened).toHaveBeenCalledTimes(2);
  },
};

/** A drop adds files, and the area marks itself while a file is dragged over it. */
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

/** A `ref` reaches the native file input. */
export const ActionsTakeARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <FileUpload {...args} ref={inputRef} />,
  play: async ({ canvasElement }) => {
    await expect(inputRef.current).not.toBeNull();
    await expect(inputRef.current).toBe(
      canvasElement.querySelector('[data-slot="file-upload-input"]'),
    );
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

/** A turned-off area leaves out the words that ask for a drop. */
export const StatesDisabledDoesNotAskForADrop: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    /* Nothing can be dropped here, so the area doesn't ask for it. */
    await expect(within(canvasElement).queryByText(/drop/)).toBeNull();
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
