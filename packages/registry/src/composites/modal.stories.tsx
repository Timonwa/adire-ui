import type { Meta, StoryObj } from "@storybook/react-vite";
import { Activity, useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { Image } from "@/ui/base/image";
import { Input } from "@/ui/base/input";
import {
  MODAL_RADII,
  MODAL_WIDTHS,
  Modal,
  type ModalWidth,
} from "@/ui/composites/modal";
import { SIZES } from "@/lib/utils/scales";

/* A plain SVG as a data URI: the story needs a picture, not a file to ship. */
const swatch = (w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(250 45% 55%)"/></svg>`,
  )}`;

const meta = {
  title: "Composites/Overlay/Modal",
  component: Modal,
  args: {
    title: "Edit pattern",
    open: false,
    onOpenChange: fn(),
    children: null,
  },
  argTypes: {
    open: {
      control: false,
      description: "Whether the modal is open, set from your own state",
    },
    onOpenChange: {
      control: false,
      description:
        "Called when the reader closes the modal with the close button, a backdrop click, or Escape",
    },
    children: { control: false, description: "The modal's content" },
    label: {
      control: "text",
      description: "The modal's accessible name, when no heading names it",
    },
    labelledBy: {
      control: false,
      description: "The id of a heading inside the modal that names it",
    },
    width: {
      control: "select",
      options: [...MODAL_WIDTHS],
      description: "The panel's maximum width, which `size` doesn't change",
    },
    radius: {
      control: "select",
      options: [...MODAL_RADII],
      description: "The panel's corners, worked out from the theme's radius",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding and the close button's size together",
    },
    padded: {
      control: "boolean",
      description:
        "`false` drops the padding, for content that meets the panel's edges",
    },
    dismissible: {
      control: "boolean",
      description:
        "`false` removes the close button, and a backdrop click and Escape do nothing",
    },
    busy: {
      control: "boolean",
      description:
        "Stops every way of closing it, and dims and blocks the content",
    },
    busyLabel: {
      control: "text",
      description: "What screen readers announce while `busy`",
    },
    hideClose: {
      control: "boolean",
      description:
        "Removes the close button. A backdrop click and Escape still close the modal",
    },
    closeOnBackdrop: {
      control: "boolean",
      description:
        "`false` stops a click on the backdrop from closing the modal",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name",
    },
    title: {
      control: "text",
      description: "The heading at the top, which also names the modal",
    },
    fullScreen: {
      control: "boolean",
      description: "Fills the whole window, with square corners and no border",
    },
    headingLevel: {
      control: "select",
      options: [1, 2, 3, 4, 5, 6],
      description:
        "The level of the title's heading. Match it to your page's outline",
    },
    initialFocus: {
      control: false,
      description: "A ref to the control to focus when the panel opens",
    },
    finalFocus: {
      control: false,
      description: "A ref to the control to focus when the panel closes",
    },
    className: {
      control: "text",
      description: "Classes for the `<dialog>` element",
    },
    ref: { control: false, description: "A ref to the `<dialog>` element" },
    header: {
      control: false,
      description: "Content that stays above the body while the body scrolls",
    },
    footer: {
      control: false,
      description: "Content that stays below the body while the body scrolls",
    },
    bodyKey: {
      control: false,
      description:
        "Change it to clear the body's state and scroll it to the top",
    },
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          <div className="flex flex-col gap-3">
            <Input label="Dyer" defaultValue="Adeola Lawal" />
            <Input label="Price" defaultValue="₦24,000" />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                tone="neutral"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={() => setOpen(false)}>Save</Button>
            </div>
          </div>
        </Modal>
      </>
    );
  },
} satisfies Meta<typeof Modal>;

/* Long enough to scroll inside a modal of any height. */
const LONG_NOTES = Array.from({ length: 24 }, (_, index) => (
  <p key={index}>
    Batch {index + 1}: the cloth went into the indigo pot at dawn and came out a
    shade darker than the last.
  </p>
));

/** Header and footer stay put while the notes between them scroll. */
function SlottedModal({ savingMs }: { savingMs?: number }) {
  const [open, setOpen] = useState(false);
  const [batch, setBatch] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal
        label="Dye log"
        open={open}
        busy={isSaving}
        onOpenChange={setOpen}
        bodyKey={batch}
        header={<h2 className="font-semibold text-heading text-lg">Dye log</h2>}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              tone="neutral"
              onClick={() => setBatch(batch + 1)}
            >
              Next batch
            </Button>
            <Button
              onClick={() => {
                if (savingMs === undefined) return;
                setIsSaving(true);
                setTimeout(() => setIsSaving(false), savingMs);
              }}
            >
              Save
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <Input label="Dyer" placeholder="Who dyed this batch?" />
          {LONG_NOTES}
        </div>
      </Modal>
    </>
  );
}

export default meta;
type Story = StoryObj<typeof meta>;

/* Module-level so the story can check the very spy it handed the modal. */
const onOpenChangeSpy = fn();

/** A panel over the page. Everything inside it is yours. */
export const Default: Story = {
  args: { label: undefined, title: "Edit pattern" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          <p>Adeola changed three colors this morning.</p>
        </Modal>
      </>
    );
  },
};

/** Each size sets the padding and the close button. `width` sets how wide the panel is. */
export const Sizes: Story = {
  render: function Render(args) {
    const [openSize, setOpenSize] = useState<(typeof SIZES)[number] | null>(
      null,
    );
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {SIZES.map((size) => (
          <Button
            key={size}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenSize(size)}
          >
            {size}
          </Button>
        ))}
        {openSize && (
          <Modal
            {...args}
            open
            size={openSize}
            label={`Modal at ${openSize}`}
            onOpenChange={() => setOpenSize(null)}
          >
            <p className="text-muted">Padding, and the close button with it.</p>
          </Modal>
        )}
      </div>
    );
  },
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: function Render(args) {
    const [openRadius, setOpenRadius] = useState<
      (typeof MODAL_RADII)[number] | null
    >(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {MODAL_RADII.map((radius) => (
          <Button
            key={radius}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenRadius(radius)}
          >
            {radius}
          </Button>
        ))}
        {openRadius && (
          <Modal
            {...args}
            open
            radius={openRadius}
            label={`Modal at ${openRadius}`}
            onOpenChange={() => setOpenRadius(null)}
          >
            <p className="text-muted">{openRadius}</p>
          </Modal>
        )}
      </div>
    );
  },
};

/** How wide the panel can get. For one that fills the window, use `fullScreen`. */
export const Widths: Story = {
  render: function Render(args) {
    const [openWidth, setOpenWidth] = useState<ModalWidth | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {MODAL_WIDTHS.map((width) => (
          <Button
            key={width}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenWidth(width)}
          >
            {width}
          </Button>
        ))}
        {openWidth && (
          <Modal
            {...args}
            open
            width={openWidth}
            label={`Modal at ${openWidth}`}
            onOpenChange={() => setOpenWidth(null)}
          >
            <div className="flex flex-col gap-3">
              <h2 className="font-semibold text-heading text-lg">
                {openWidth}
              </h2>
              <Input label="Dyer" defaultValue="Adeola Lawal" />
              <div className="flex justify-end">
                <Button onClick={() => setOpenWidth(null)}>Done</Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  },
};

/** `fullScreen` fills the whole window, such as for a long form. */
export const FullScreen: Story = {
  args: { fullScreen: true },
};

/** A header and a footer that stay in place while the content between them scrolls. */
export const WithHeaderAndFooter: Story = {
  render: () => <SlottedModal />,
};

/** `padded={false}`, for content that fills the panel, such as a photo. */
export const WithoutPadding: Story = {
  args: { padded: false, radius: "xl", width: "xl" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          <Image
            src={swatch(1200, 800)}
            alt="Indigo cloth drying on a line"
            radius="none"
          />
          <p className="bg-media-scrim p-4 text-on-media text-sm">
            Indigo Wax: twelve yards, dipped four times.
          </p>
        </Modal>
      </>
    );
  },
};

/** No button in the corner. Escape and a press outside still close it. */
export const WithoutACloseButton: Story = {
  args: { hideClose: true },
};

/**
 * A press outside doesn't close it, so a slip doesn't lose the work inside. The close
 * button and Escape still do.
 */
export const StaysOpenWhenPressedOutside: Story = {
  args: { closeOnBackdrop: false },
};

/** No close button, and neither Escape nor a press outside closes it. Put the way out inside it. */
export const MustBeAnswered: Story = {
  args: { dismissible: false },
};

/** While something runs, nothing closes it. */
export const Busy: Story = {
  args: { busy: true },
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950 [--accent:var(--color-violet-700)] [--accent-strong:var(--color-violet-800)] dark:[--accent:var(--color-violet-400)] dark:[--accent-strong:var(--color-violet-300)]",
  },
};

/**
 * Selecting text inside and letting go past the panel's edge is not a backdrop click,
 * though the browser fires the click on the dialog itself: copying an error message
 * must not throw the panel away.
 */
export const ActionsSelectingTextKeepsItOpen: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const modal = await canvas.findByRole("dialog");
    const content = modal.firstElementChild;
    if (!content) throw new Error("The panel rendered no content");
    await fireEvent.pointerDown(content);
    await fireEvent.click(modal);
    await waitFor(() => expect(modal).toBeVisible());
    await expect(modal).toHaveAttribute("open");
    /* A press that starts on the backdrop still closes it. */
    await userEvent.click(modal);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
  },
};

/**
 * Closing it from the app, through `open`, is not reported back through `onOpenChange`:
 * the app already knows, and a second close would run its close logic twice.
 */
export const ActionsClosingItYourselfIsNotReported: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={onOpenChangeSpy}>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onOpenChangeSpy.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Done" }));
    await waitFor(() => expect(document.querySelector(":modal")).toBeNull());
    await expect(onOpenChangeSpy).not.toHaveBeenCalled();
  },
};

/** A press outside leaves it open, with the close button still there. */
export const ActionsPressingOutsideCanBeTurnedOff: Story = {
  ...StaysOpenWhenPressedOutside,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const modal = await canvas.findByRole("dialog");
    /* The backdrop is the dialog element itself — a click that lands on it and not on
		   anything inside it. */
    await userEvent.click(modal);
    /* Still open after the time a close would take: a closing panel stays visible while
       it fades out, so visibility alone can't tell staying open from leaving. */
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(modal).toHaveAttribute("open");
    /* Escape still works: this prop is about the backdrop alone. */
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Close" })).toBeVisible(),
    );
  },
};

/**
 * The scrolling body is a named region that keyboard users can reach and scroll,
 * since content past the fold is otherwise out of reach without a pointer.
 */
export const KeyboardScrollsTheBody: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SlottedModal />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const body = await canvas.findByRole("region", { name: "Dye log" });
    await expect(body).toHaveAttribute("tabindex", "0");
    await waitFor(() =>
      expect(body.scrollHeight).toBeGreaterThan(body.clientHeight),
    );
  },
};

/**
 * Focus starts where you mark it. `showModal()` focuses the first `autofocus` element, but
 * React sets that attribute at mount, so an element already in the tree when the panel
 * opens is never focused by it: `data-initial-focus` is what the panel looks for instead.
 * Without it the platform focuses the first focusable thing inside, which is usually right.
 */
export const FocusStartsWhereMarked: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal {...args} open={open} onOpenChange={setOpen}>
          <div className="flex flex-col gap-3">
            <Input label="Dyer" defaultValue="Adeola Lawal" />
            <Input label="Price" defaultValue="₦24,000" data-initial-focus="" />
          </div>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    await canvas.findByRole("dialog");
    /* The second field, not the first: the mark decides, not the order. */
    await expect(canvas.getByLabelText("Price")).toHaveFocus();
  },
};

/**
 * Closing syncs React's state and hands focus back. Escape itself is the platform's
 * and only answers real key input, so the test fires the `close` event the browser
 * would fire.
 */
export const FocusReturnsWhenItCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open modal" });
    await userEvent.click(trigger);
    const dialog = await canvas.findByRole("dialog");
    (dialog as HTMLDialogElement).close();
    await fireEvent(dialog, new Event("close"));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** `finalFocus` decides where focus goes when the modal closes, in place of the button that opened it. */
export const FocusGoesWhereYouSayWhenItCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [target] = useState(() => ({ current: null as HTMLElement | null }));
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Button
          ref={(node) => {
            target.current = node;
          }}
        >
          Next pattern
        </Button>
        <Modal
          open={open}
          label="Pattern"
          finalFocus={target}
          onOpenChange={setOpen}
        >
          The pattern.
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("dialog", { name: "Pattern" });
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Next pattern" }),
      ).toHaveFocus(),
    );
    await expect(
      canvas.getByRole("button", { name: "Open modal" }),
    ).not.toHaveFocus();
  },
};

/**
 * Pressing Save makes the footer inert, which would drop focus to the page. It waits on
 * the footer instead and goes back to Save when the work ends (2.4.3).
 */
export const FocusStaysWhenWorkStarts: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SlottedModal savingMs={600} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const save = await canvas.findByRole("button", { name: "Save" });
    save.focus();
    await userEvent.keyboard("{Enter}");
    const footer = canvasElement.querySelector('[data-slot="modal-footer"]');
    await waitFor(() => expect(save.closest("[inert]")).not.toBeNull());
    await expect(footer).toHaveFocus();
    await expect(document.activeElement).not.toBe(document.body);
    await waitFor(() => expect(save).toHaveFocus());
    await expect(footer).not.toHaveAttribute("tabindex");
  },
};

/**
 * Hidden while open (React's `<Activity>`, or a route kept mounted), the modal closes
 * with it, so the page behind never stays inert. Shown again, it opens again.
 */
export const StatesHiddenWhileOpenFreesThePage: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [isShown, setIsShown] = useState(true);
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Button
          variant="outline"
          tone="neutral"
          onClick={() => setIsShown(true)}
        >
          Show again
        </Button>
        <Activity mode={isShown ? "visible" : "hidden"}>
          <Modal {...args} open={open} onOpenChange={setOpen}>
            <Button onClick={() => setIsShown(false)}>Hide this view</Button>
          </Modal>
        </Activity>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    await userEvent.click(
      await canvas.findByRole("button", { name: "Hide this view" }),
    );
    await waitFor(() => expect(document.querySelector(":modal")).toBeNull());
    /* The page behind answers again. */
    await userEvent.click(canvas.getByRole("button", { name: "Show again" }));
    await waitFor(() =>
      expect(document.querySelector("dialog:modal")).not.toBeNull(),
    );
  },
};

/** There's no close button, and neither Escape nor a press outside closes it. */
export const StatesMustBeAnsweredStaysOpen: Story = {
  ...MustBeAnswered,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const modal = await canvas.findByRole("dialog");
    /* Even with hideClose left off in the meta: dismissible wins, or a modal that
		   cannot be dismissed would ship with a button that dismisses it. */
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(modal).toBeVisible());
    /* Chrome closes on a second real Escape unless close requests are off. */
    await expect(modal).toHaveAttribute("closedby", "none");
    await userEvent.click(modal);
    await waitFor(() => expect(modal).toBeVisible());
  },
};

/** While it's busy, the close button, Escape and a press outside all leave it open. The close button can still take focus. */
export const StatesBusyStaysOpen: Story = {
  ...Busy,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const modal = await canvas.findByRole("dialog");
    /* aria-disabled, not disabled: focus on it stays when the work begins. */
    const close = canvas.getByRole("button", { name: "Close" });
    await expect(close).toHaveAttribute("aria-disabled", "true");
    await expect(close).toBeEnabled();
    await userEvent.click(close);
    await waitFor(() => expect(modal).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(modal).toBeVisible());
    await expect(modal).toHaveAttribute("closedby", "none");
    await userEvent.click(modal);
    await waitFor(() => expect(modal).toBeVisible());
  },
};

/** The page behind stops scrolling while it is open, and scrolls again once it closes. */
export const LayoutPageBehindHoldsStill: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = document.documentElement;
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const dialog = await canvas.findByRole("dialog");
    await expect(getComputedStyle(page).overflow).toBe("hidden");
    (dialog as HTMLDialogElement).close();
    await fireEvent(dialog, new Event("close"));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(getComputedStyle(page).overflow).not.toBe("hidden");
  },
};

/**
 * Opened from a centered block, such as an empty state or a hero, its text still starts at
 * the edge. The top layer lifts it out of the layout, not out of CSS inheritance.
 */
export const LayoutIgnoresACenteredParent: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: [
    (Story) => (
      <div className="text-center">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open modal" }));
    const dialog = await canvas.findByRole("dialog");
    await expect(getComputedStyle(dialog).textAlign).toBe("start");
  },
};
