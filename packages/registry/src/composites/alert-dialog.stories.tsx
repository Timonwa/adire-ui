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
import {
  ALERT_DIALOG_TONES,
  ALERT_DIALOG_RADII,
  ALERT_DIALOG_WIDTHS,
  type AlertDialogTone,
  type AlertDialogWidth,
  AlertDialog,
  type AlertDialogSize,
} from "@/ui/composites/alert-dialog";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Overlay/AlertDialog",
  component: AlertDialog,
  args: {
    title: "Publish the “Indigo Wax” palette?",
    open: false,
    onOpenChange: fn(),
    onConfirm: fn(),
  },
  argTypes: {
    open: {
      control: false,
      description: "Whether the dialog is open, set from your own state",
    },
    onOpenChange: {
      control: false,
      description:
        "Called when the reader closes the dialog with Cancel, the close button, a backdrop click or Escape",
    },
    onConfirm: {
      control: false,
      description:
        "Called when the confirm button is pressed; without it, only the cancel button shows",
    },
    title: {
      control: "text",
      description: "The question, as a heading that also names the dialog",
    },
    description: {
      control: "text",
      description: "What confirming does, read after the title",
    },
    children: {
      control: false,
      description:
        "Content under the description, such as a list or a checkbox",
    },
    confirmLabel: {
      control: "text",
      description: "The confirm button's text, naming the action",
    },
    cancelLabel: {
      control: "text",
      description: "The text on the button that closes the dialog",
    },
    busy: {
      control: "boolean",
      description:
        "Shows the confirm button loading and stops every way of closing the dialog",
    },
    busyLabel: {
      control: "text",
      description: "Announced while busy, when the dialog has children",
    },
    confirmDisabled: {
      control: "boolean",
      description:
        "Disables the confirm button until something inside is done; cancel stays active",
    },
    tone: {
      control: "inline-radio",
      options: [...ALERT_DIALOG_TONES],
      description:
        "The main button's color, with an icon beside the title for a status tone",
    },
    width: {
      control: "select",
      options: [...ALERT_DIALOG_WIDTHS],
      description: "The panel's maximum width, apart from the text size",
    },
    radius: {
      control: "select",
      options: [...ALERT_DIALOG_RADII],
      description: "The panel's corners, worked out from the theme's radius",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The padding, text, buttons and icon together, but not the width",
    },
    dismissible: {
      control: "boolean",
      description:
        "False removes the close button and the backdrop click, and Escape does nothing",
    },
    hideClose: {
      control: "boolean",
      description:
        "Removes the close button; the backdrop click and Escape still close",
    },
    closeOnBackdrop: {
      control: "boolean",
      description: "False stops a click on the backdrop closing the dialog",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name",
    },
    headingLevel: {
      control: "select",
      options: [1, 2, 3, 4, 5, 6],
      description:
        "The level of the title's heading. Match it to your page outline",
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
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        {/* Says nothing about the action: this trigger is shared by every story,
				    and each of them confirms something different. The dialog's own copy is
				    what carries the scenario. It also keeps the two controls' accessible
				    names distinct from the confirm button's. */}
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <AlertDialog
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange(next);
            setOpen(next);
          }}
          /* Only when the story asked for one: passing a function unconditionally
					   would mean no story could ever show a dialog without a confirm. */
          onConfirm={
            args.onConfirm
              ? () => {
                  args.onConfirm?.();
                  setOpen(false);
                }
              : undefined
          }
        />
      </>
    );
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A question with two answers. Focus starts on the safe one, so Enter never confirms a
 * destruction by accident.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog", {
      name: "Publish the “Indigo Wax” palette?",
    });
    await waitFor(() => expect(dialog).toBeVisible());
  },
};

/** A line under the title that says what happens next, and a button named for the action. */
export const WithDescription: Story = {
  args: {
    description:
      "Anyone installing from your registry gets it as the default theme.",
    confirmLabel: "Publish palette",
  },
};

/**
 * How wide the panel may get, at every step, with the type held at md throughout: room to
 * explain is not the same as bigger words.
 */
export const Widths: Story = {
  render: function Render(args) {
    const [openWidth, setOpenWidth] = useState<AlertDialogWidth | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {ALERT_DIALOG_WIDTHS.map((width) => (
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
          <AlertDialog
            {...args}
            open
            width={openWidth}
            size="md"
            title={`Publish the “Indigo Wax” palette? (${openWidth})`}
            onOpenChange={() => setOpenWidth(null)}
            onConfirm={() => setOpenWidth(null)}
          />
        )}
      </div>
    );
  },
};

/**
 * Type and padding, at every step. The panel's width is `width` and does not move with
 * it. One at a time, since a dialog owns the top layer.
 */
export const Sizes: Story = {
  render: function Render(args) {
    const [openSize, setOpenSize] = useState<AlertDialogSize | null>(null);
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
          <AlertDialog
            {...args}
            open
            size={openSize}
            title={`Publish the “Indigo Wax” palette? (${openSize})`}
            onOpenChange={() => setOpenSize(null)}
            onConfirm={() => setOpenSize(null)}
          />
        )}
      </div>
    );
  },
};

/**
 * The rounding the panel accepts. A dialog never goes fully round, so the ladder stops
 * short of it. The theme decides what each step is worth.
 */
export const Radii: Story = {
  render: function Render(args) {
    const [openRadius, setOpenRadius] = useState<
      (typeof ALERT_DIALOG_RADII)[number] | null
    >(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {ALERT_DIALOG_RADII.map((radius) => (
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
          <AlertDialog
            {...args}
            open
            radius={openRadius}
            title={`Publish the “Indigo Wax” palette? (${openRadius})`}
            onOpenChange={() => setOpenRadius(null)}
            onConfirm={() => setOpenRadius(null)}
          />
        )}
      </div>
    );
  },
};

/** More than a sentence: what the answer actually covers. */
export const WithBody: Story = {
  args: {
    children: (
      <ul className="list-disc space-y-1 ps-5 text-muted">
        <li>12 swatches</li>
        <li>The dark-mode overrides</li>
        <li>A contrast report for every pairing</li>
      </ul>
    ),
  },
};

/**
 * Every tone, since the difference is the point. The brand tones carry no icon at all;
 * success, info, warning and danger each say what kind of answer is being asked for
 * before a word of it is read.
 *
 * Which to reach for: **primary** for an ordinary question, **secondary** for a lesser
 * one beside it, **neutral** for a change that costs nothing, **success** for a dialog
 * that reports rather than asks, **info** for a consequence worth stating that is not a
 * risk, **warning** for a loss that is not destruction (unsaved work, a dropped draft)
 * and **danger** for the one that cannot be taken back. Say the noun in the confirm
 * button either way: "Delete palette", never "OK".
 *
 * Opened one at a time, since a dialog owns the top layer.
 */
export const Tones: Story = {
  render: function Render(args) {
    const [tone, setTone] = useState<AlertDialogTone | null>(null);
    const COPY: Record<
      AlertDialogTone,
      { title: string; description: string; confirm: string }
    > = {
      primary: {
        title: "Publish the “Indigo Wax” palette?",
        description:
          "Anyone installing from your registry gets it as the default.",
        confirm: "Publish palette",
      },
      secondary: {
        title: "Duplicate this palette?",
        description:
          "The copy opens as a draft, so the published one keeps its swatches.",
        confirm: "Duplicate",
      },
      neutral: {
        title: "Archive the “Indigo Wax” palette?",
        description:
          "It leaves the listing. Apps that already installed it keep working.",
        confirm: "Archive",
      },
      success: {
        title: "Palette published",
        description:
          "Indigo Wax is live, and installs as @adire-ui/indigo-wax. Nothing left to do.",
        confirm: "View it in the registry",
      },
      info: {
        title: "Rebuild the registry?",
        description:
          "Every installed component is regenerated. Your source is untouched.",
        confirm: "Rebuild",
      },
      warning: {
        title: "Leave without saving?",
        description: "Twelve swatches and the contrast pass are unsaved.",
        confirm: "Leave without saving",
      },
      danger: {
        title: "Delete the “Indigo Wax” palette?",
        description: "This cannot be undone. Nobody can install it again.",
        confirm: "Delete palette",
      },
    };
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {ALERT_DIALOG_TONES.map((each) => (
          <Button
            key={each}
            variant="outline"
            tone="neutral"
            onClick={() => setTone(each)}
          >
            {each}
          </Button>
        ))}
        {tone && (
          <AlertDialog
            {...args}
            open
            tone={tone}
            title={COPY[tone].title}
            description={COPY[tone].description}
            confirmLabel={COPY[tone].confirm}
            onOpenChange={() => setTone(null)}
            onConfirm={() => setTone(null)}
          />
        )}
      </div>
    );
  },
};

/**
 * A dialog that reports rather than asks. There is no such thing as a dialog with no
 * button: with nothing to confirm, the one that closes is the answer, so it takes the
 * tone and is worded as an acknowledgement rather than a cancellation.
 */
export const Acknowledgement: Story = {
  args: {
    title: "Palette published",
    description: "Find it in the registry whenever you need it.",
    onConfirm: undefined,
    confirmLabel: undefined,
    cancelLabel: "Got it",
    tone: "success",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    /* One answer, and it is the acknowledgement. */
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Got it" }),
      ).toBeVisible(),
    );
    await expect(
      within(dialog).queryByRole("button", { name: /Confirm|Publish/ }),
    ).toBeNull();
  },
};

/**
 * No close button, but still dismissible by the backdrop and Escape, for a question whose
 * answers are the way out, so a third control in the corner only adds noise.
 */
export const WithoutACloseButton: Story = {
  args: { hideClose: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    /* Still leaveable: hideClose takes the button away, not the ways out. */
    await userEvent.click(dialog);
    await waitFor(() => expect(canvas.queryByRole("alertdialog")).toBeNull());
  },
};

/**
 * A stray click on the backdrop no longer discards the question. The close button and
 * Escape still work: this prop guards against the accident, not against leaving. For a
 * dialog that must not be left at all, use `dismissible`.
 */
export const BackdropIgnoresStrayClicks: Story = {
  args: { closeOnBackdrop: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    await userEvent.click(dialog);
    await waitFor(() => expect(dialog).toBeVisible());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Close" })).toBeVisible(),
    );
  },
};

/**
 * A decision with no way around it: no close button, no backdrop click, and Escape
 * does nothing. The two answers in the footer are the only exits, which is the point:
 * use it where deferring the choice would leave the app in a state it cannot render.
 */
export const MustBeAnswered: Story = {
  args: {
    dismissible: false,
    title: "Two themes claim the same name",
    description:
      "“Indigo Wax” already exists in this registry. Replace it, or keep both and rename.",
    confirmLabel: "Replace it",
    cancelLabel: "Keep both",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = canvas.getByRole("alertdialog");
    /* No close button offered, and Escape leaves it standing. */
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).toBeVisible());
    /* Real Escape, pressed twice, was checked separately: Chrome closes a dialog on
		   the second press unless close requests are off. */
    await expect(dialog).toHaveAttribute("closedby", "none");
  },
};

/** The confirm button waits while the action runs, and cannot be pressed again. */
export const Confirming: Story = {
  args: { busy: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");

    /* Every way out is shut while the action runs: dismissing mid-flight would
		   abandon work the caller has already started. aria-disabled, not disabled, so
		   either keeps focus if it had it when the work began. */
    const cancel = canvas.getByRole("button", { name: "Cancel" });
    const close = canvas.getByRole("button", { name: "Close" });
    await expect(cancel).toHaveAttribute("aria-disabled", "true");
    await expect(close).toHaveAttribute("aria-disabled", "true");
    await expect(cancel).toBeEnabled();
    await userEvent.click(cancel);
    await userEvent.click(close);
    /* No close request reaches it: Chrome would close on a second Escape otherwise. */
    await expect(dialog).toHaveAttribute("closedby", "none");

    /* Escape leaves it standing, and so does a click on the backdrop — which is the
		   dialog element itself, since the backdrop is not an element of its own. */
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(dialog);
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/**
 * The confirm waits on something inside, such as a phrase typed or a box ticked, while
 * cancel stays live: waiting is not the same as running.
 */
export const ConfirmWaits: Story = {
  args: { ...WithDescription.args, confirmDisabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await canvas.findByRole("alertdialog");
    await expect(
      canvas.getByRole("button", { name: "Publish palette" }),
    ).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Cancel" })).toBeEnabled();
  },
};

/**
 * Focus starts on cancel, so pressing Enter on open dismisses rather than confirms.
 * Mark another control `data-initial-focus` to start somewhere else.
 */
export const FocusStartsOnTheSafeAnswer: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await canvas.findByRole("alertdialog");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus(),
    );
    /* Dismissible, so Escape is the platform's as usual. */
    await expect(canvas.getByRole("alertdialog")).not.toHaveAttribute(
      "closedby",
    );
  },
};

/**
 * Named by its own heading and described by its consequence, so a screen reader
 * reads the question and what confirming does, without hunting for either.
 */
export const NamedForAssistiveTech: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithDescription.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    const described = dialog.getAttribute("aria-describedby");
    await expect(
      document.getElementById(described as string),
    ).toHaveTextContent(/installing from your registry/);
  },
};

/**
 * Escape is the platform's: a modal `<dialog>` closes itself, and no JS here
 * duplicates that. What this library owns is keeping React's state in step with it and
 * putting focus back, so the test fires the `close` event the platform would fire,
 * because a synthetic Escape cannot trigger a browser behavior reserved for real
 * input. (Verified with real key input separately: Escape closes and focus returns.)
 */
export const ClosingSyncsStateAndReturnsFocus: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.click(trigger);
    const dialog = await canvas.findByRole("alertdialog");

    (dialog as HTMLDialogElement).close();
    await fireEvent(dialog, new Event("close"));

    await waitFor(() => expect(canvas.queryByRole("alertdialog")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The page behind is inert while it is open: that is what modal means. */
export const PageBehindIsInert: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.click(trigger);
    await canvas.findByRole("alertdialog");
    /* Clicking the trigger behind the backdrop does nothing at all. */
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await waitFor(() => expect(canvas.getByRole("alertdialog")).toBeVisible());
  },
};

/**
 * A press on the panel's own padding, such as starting to select the title, is not the
 * backdrop, so the dialog stays open.
 */
export const PanelPaddingKeepsItOpen: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    await waitFor(() => expect(dialog).toBeVisible());
    const box = dialog.getBoundingClientRect();
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: dialog,
      coords: { clientX: box.left + 4, clientY: box.top + 4 },
    });
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole("alertdialog")).toBeVisible();
  },
};

const dialogRef = createRef<HTMLDialogElement>();

/** A ref reaches the `<dialog>` element, and the panel's own ref still opens it. */
export const RefReachesTheDialog: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <AlertDialog {...args} open ref={dialogRef} />,
  play: async () => {
    await waitFor(() => expect(dialogRef.current?.open).toBe(true));
    await expect(dialogRef.current?.tagName).toBe("DIALOG");
  },
};

/** With no body, the busy label is still announced, from a status region rendered from the start. */
export const BusyIsAnnouncedWithoutABody: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render({ onOpenChange }) {
    const [busy, setBusy] = useState(false);
    return (
      <AlertDialog
        open
        busy={busy}
        busyLabel="Publishing the pattern"
        title="Publish the pattern?"
        onOpenChange={onOpenChange}
        onConfirm={() => setBusy(true)}
        confirmLabel="Publish"
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const dialog = await canvas.findByRole("alertdialog");
    const status = within(dialog).getByRole("status");
    await expect(status).toHaveTextContent(/^$/);
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Publish" }),
    );
    await waitFor(() =>
      expect(status).toHaveTextContent("Publishing the pattern"),
    );
  },
};

/** Cancel closes with the reason `cancel`, so the app can tell it from Escape or the close button. */
export const CancelReportsItsReason: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render({ onConfirm }) {
    const [open, setOpen] = useState(true);
    const [reason, setReason] = useState("");
    return (
      <>
        <output data-testid="reason">{reason}</output>
        <AlertDialog
          open={open}
          title="Delete the pattern?"
          onOpenChange={(next, why) => {
            setOpen(next);
            setReason(why ?? "");
          }}
          onConfirm={onConfirm}
          confirmLabel="Delete"
        />
      </>
    );
  },
  play: async ({ args, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    );
    await waitFor(() =>
      expect(within(canvasElement).getByTestId("reason")).toHaveTextContent(
        "cancel",
      ),
    );
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
};

/** In right-to-left the close button sits at the panel's left, and the answers at its left end. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithDescription.args },
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await canvas.findByRole("alertdialog");
    await waitFor(() => expect(dialog).toBeVisible());
    const middle = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    const panel = middle(dialog);
    const title = canvas.getByRole("heading").getBoundingClientRect();
    const close = canvas.getByRole("button", { name: "Close" });
    await expect(middle(close)).toBeLessThan(panel);
    await expect(close.getBoundingClientRect().right).toBeLessThanOrEqual(
      title.left,
    );
    /* The footer packs to the end: Cancel comes first, so it sits right of the confirm. */
    await expect(
      middle(canvas.getByRole("button", { name: "Publish palette" })),
    ).toBeLessThan(middle(canvas.getByRole("button", { name: "Cancel" })));
    /* Packed to the left edge: measured from the edges, not the middle, so wider type
       on another machine can't move the result. */
    const box = dialog.getBoundingClientRect();
    const confirm = canvas
      .getByRole("button", { name: "Publish palette" })
      .getBoundingClientRect();
    const cancel = canvas
      .getByRole("button", { name: "Cancel" })
      .getBoundingClientRect();
    await expect(confirm.left - box.left).toBeLessThan(
      box.right - cancel.right,
    );
  },
};
