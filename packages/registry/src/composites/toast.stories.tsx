import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Toaster, toast, type Toast } from "@/ui/composites/toast";

const SAMPLE: Toast[] = [
  {
    id: "1",
    tone: "success",
    title: "Pattern published",
    description: "Indigo wax is live in your shop.",
  },
  {
    id: "2",
    tone: "warning",
    title: "Stall almost full",
    description: "48 of 50 pattern slots used.",
  },
];

const meta = {
  title: "Composites/Feedback/Toast",
  component: Toaster,
  args: {},
  argTypes: {
    hotkey: {
      control: "text",
      description:
        "The key that moves focus into the stack; `false` turns it off",
    },
    toasts: {
      control: false,
      description:
        "The toasts to show, from your own state, in place of the ones toast() queues",
    },
    onDismiss: {
      control: false,
      description:
        "Runs with a toast's id when it's closed or its time runs out",
    },
    position: {
      control: "select",
      options: [
        "top-start",
        "top-center",
        "top-end",
        "bottom-start",
        "bottom-center",
        "bottom-end",
      ],
      description: "Where the stack sits on screen",
    },
    max: {
      control: "number",
      description:
        "The most toasts shown at once; past it, the oldest stop showing",
    },
    duration: {
      control: "number",
      description:
        "Milliseconds each toast stays on screen, unless it sets its own duration",
    },
    label: {
      control: "text",
      description: "The accessible name of the region holding the toasts",
    },
    closeLabel: {
      control: "text",
      description: "The accessible name of each toast's close button",
    },
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One Toaster in your app shows every toast that `toast()` sends, here when the button is pressed. */
export const Default: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <>
      <Button onClick={() => toast.success({ title: "Pattern saved" })}>
        Save the pattern
      </Button>
      <Toaster {...args} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Save the pattern" }),
    );
    await waitFor(() =>
      expect(canvas.getByText("Pattern saved")).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(canvas.queryByText("Pattern saved")).toBeNull());
  },
};

/** Your own state in place of toast(), here two toasts that stay until they're closed. */
export const FromYourOwnState: Story = {
  args: { toasts: SAMPLE, duration: 0, onDismiss: fn() },
};

/**
 * One of each kind of outcome. Brand tones are left out: a toast reports what
 * happened, and "primary" is not an outcome.
 */
export const Tones: Story = {
  args: {
    duration: 0,
    toasts: [
      { id: "n", title: "Draft saved" },
      { id: "s", tone: "success", title: "Pattern published" },
      { id: "i", tone: "info", title: "New version available" },
      { id: "w", tone: "warning", title: "Stall almost full" },
      { id: "d", tone: "danger", title: "Publish failed" },
    ],
  },
};

/** A toast with an action has no timer by default, so the action stays reachable. */
export const WithAnAction: Story = {
  args: {
    toasts: [
      {
        id: "undo",
        title: "Palette archived",
        description: "Indigo Wax moved out of the registry.",
        action: (
          <Button size="xs" variant="outline" tone="neutral">
            Undo
          </Button>
        ),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The toast scales in, so it is briefly transparent: wait for it to arrive. */
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Undo" })).toBeVisible(),
    );
  },
};

/** Dismissing is reported; removing it from the list is the caller's. */
export const Dismissing: Story = {
  args: { ...FromYourOwnState.args, duration: 0, toasts: SAMPLE.slice(0, 1) },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    /* Reported once the exit has played, not on the click. */
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith("1"));
  },
};

/** Past `max` the oldest stop being drawn, so a burst cannot bury the page. */
export const CappedStack: Story = {
  args: {
    duration: 0,
    max: 2,
    toasts: Array.from({ length: 5 }, (_, index) => ({
      id: String(index),
      title: `Message ${index + 1}`,
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("status")).toHaveLength(2);
    /* The newest survive. */
    await waitFor(() => expect(canvas.getByText("Message 5")).toBeVisible());
  },
};

/** Top center, for an app whose important controls sit at the bottom of the screen. */
export const TopCenter: Story = {
  args: { ...FromYourOwnState.args, duration: 0, position: "top-center" },
  play: async ({ canvasElement }) => {
    /* Measured, not eyeballed: the stack has a max-width, so pinning both inline
		   edges without auto margins over-constrains the box and CSS parks it against
		   the start edge, which renders as top-start and looks like nothing is wrong. */
    const doc = canvasElement.ownerDocument;
    const region = within(doc.body).getByRole("region", {
      name: "Notifications",
    });
    const box = region.getBoundingClientRect();
    const viewport = doc.documentElement.clientWidth;
    await expect(Math.abs(box.left - (viewport - box.right))).toBeLessThan(2);
    /* And genuinely narrower than the viewport, or "centered" means nothing. */
    await expect(box.width).toBeLessThan(viewport);
  },
};

/**
 * Four arriving a second and a half apart, each keeping the default five seconds on
 * screen, so the stack builds, shifts as one leaves, and closes up behind it. The
 * other multi-toast stories mount their set at once, which shows a full stack but
 * never the movement.
 */
export const StacksOverTime: Story = {
  args: { toasts: undefined, onDismiss: undefined },
  render: function Render(args) {
    useEffect(() => {
      const arrivals: [string, string, Toast["tone"]][] = [
        ["Pattern published", "Indigo wax is live in your shop.", "success"],
        ["Swatches saved", "Twelve colors, ready to publish.", "neutral"],
        ["Contrast is close", "One pairing sits just under 4.5:1.", "warning"],
        ["Publish failed", "The registry rejected the manifest.", "danger"],
      ];
      const timers = arrivals.map(([title, description, tone], index) =>
        setTimeout(
          () => toast({ id: title, title, description, tone }),
          index * 1500,
        ),
      );
      return () => {
        for (const timer of timers) clearTimeout(timer);
        toast.dismiss();
      };
    }, []);
    return <Toaster {...args} />;
  },
};

/**
 * The uncontrolled shape, and the reason the store exists: `toast()` is callable
 * from anywhere (an event handler, a promise, a file that is not a component) with
 * no provider to mount and no hook to thread.
 */
export const CalledFromAnywhere: Story = {
  args: { toasts: undefined, onDismiss: undefined },
  render: (args) => (
    <div style={{ padding: "1rem", display: "flex", gap: "0.5rem" }}>
      <Button onClick={() => toast.success({ title: "Pattern published" })}>
        Publish palette
      </Button>
      <Button
        variant="outline"
        tone="neutral"
        onClick={() => toast.danger({ title: "Publish failed" })}
      >
        Fail the publish
      </Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish palette" }),
    );
    await waitFor(() =>
      expect(canvas.getByText("Pattern published")).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(canvas.queryByText("Pattern published")).toBeNull(),
    );
  },
};

/** A toast with no action leaves on its own once its time is up. */
export const LeavesOnItsOwn: Story = {
  args: { toasts: undefined, onDismiss: undefined, duration: 600 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "brief", title: "Draft saved" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByText("Draft saved")).toBeVisible());
    await waitFor(() => expect(canvas.queryByText("Draft saved")).toBeNull(), {
      timeout: 3000,
    });
  },
};

/**
 * Closing one toast by keyboard hands focus to the other, which holds while focus is
 * on it and leaves on its timer once focus moves on.
 */
export const OthersLeaveAfterOneIsClosed: Story = {
  args: { toasts: undefined, onDismiss: undefined, duration: 600 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "first", title: "Draft saved" });
      toast({ id: "second", title: "Pattern updated" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Pattern updated")).toBeVisible(),
    );
    /* The newest sits on top of a bottom stack, so its close button comes first. */
    const [firstClose] = canvas.getAllByRole("button", { name: "Close" });
    if (!firstClose) throw new Error("No close button rendered");
    firstClose.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getAllByRole("status")).toHaveLength(1));
    const otherClose = canvas.getByRole("button", { name: "Close" });
    await expect(otherClose).toHaveFocus();
    /* Well past the duration: focus on it holds its timer. */
    await new Promise((resolve) => setTimeout(resolve, 900));
    await expect(canvas.getByText("Draft saved")).toBeVisible();
    /* Once focus leaves the stack, nothing holds the timer. */
    otherClose.blur();
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull(), {
      timeout: 3000,
    });
  },
};

/** A toast shown after the last one was closed with the pointer still leaves. */
export const NextLeavesAfterTheLastIsClosed: Story = {
  args: { toasts: undefined, onDismiss: undefined, duration: 600 },
  render: (args) => (
    <div style={{ padding: "1rem" }}>
      <Button onClick={() => toast({ title: "Draft saved" })}>
        Save draft
      </Button>
      <Toaster {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(canvas.getByText("Draft saved")).toBeVisible());
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull(), {
      timeout: 3000,
    });
  },
};

/**
 * A named region holding a `status` per toast, never `alert`, which interrupts whatever
 * a screen reader is mid-sentence on. Something that must interrupt belongs in the page
 * beside what failed, not in a corner that leaves. The region itself isn't live, so no
 * toast is announced twice.
 */
export const AnnouncedPolitely: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...FromYourOwnState.args, duration: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Notifications" });
    await expect(region).not.toHaveAttribute("aria-live");
    await expect(within(region).getAllByRole("status")).toHaveLength(2);
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/** Timers hold while focus is inside the stack, so nothing vanishes mid-tab. */
export const TimersPauseWhileFocused: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 400 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "held", title: "Draft saved" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Close" }).focus();
    /* Well past the duration, and it is still there because focus is inside. */
    await new Promise((resolve) => setTimeout(resolve, 900));
    await expect(canvas.getByText("Draft saved")).toBeVisible();
  },
};

/** Every toast is dismissible by keyboard alone. */
export const KeyboardDismisses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...FromYourOwnState.args, duration: 0, toasts: SAMPLE.slice(0, 1) },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole("button", { name: "Close" });
    dismiss.focus();
    await expect(dismiss).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    /* Reported once the exit has played, not on the key press. */
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith("1"));
  },
};

/**
 * With no exit animation (here switched off), animationend never comes, and a fallback
 * still takes the toast away instead of leaving it on screen for good.
 */
export const LeavesWithoutAnAnimation: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "still", title: "Pattern saved" });
      return () => toast.dismiss();
    }, []);
    return (
      <>
        <style>{`[data-slot="toast"] { animation: none !important; }`}</style>
        <Toaster {...args} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Pattern saved")).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(
      () => expect(canvas.queryByText("Pattern saved")).toBeNull(),
      {
        timeout: 3000,
      },
    );
  },
};

/* Records every change under `root` from now on. A region whose text changed after it
   was inserted got its words late, as screen readers need; one inserted already full
   shows no change inside it. */
function watchChanges(root: Element) {
  const records: MutationRecord[] = [];
  const observer = new MutationObserver((list) => records.push(...list));
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  return (region: Element) => {
    records.push(...observer.takeRecords());
    observer.disconnect();
    return records.some(
      (record) => record.target === region || region.contains(record.target),
    );
  };
}

/**
 * Each toast's status mounts empty and its words arrive one commit later, so screen
 * readers announce them; its close button isn't part of what is read.
 */
export const WordsArriveAfterTheToast: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => () => toast.dismiss(), []);
    return (
      <div style={{ padding: "1rem" }}>
        <Button onClick={() => toast({ title: "Pattern published" })}>
          Publish palette
        </Button>
        <Toaster {...args} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish palette" }),
    );
    const status = await canvas.findByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("Pattern published"));
    const words = status.querySelector(
      '[data-slot="toast-title"]',
    )!.parentElement!;
    await expect(changedInside(words)).toBe(true);
  },
};

/**
 * Closing a toast by keyboard moves focus to the next toast's close button, and closing
 * the last returns it to where it was before the stack, never to the page.
 */
export const ClosingKeepsFocus: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => () => toast.dismiss(), []);
    return (
      <div style={{ padding: "1rem" }}>
        <Button
          onClick={() => {
            toast({ id: "first", title: "Draft saved" });
            toast({ id: "second", title: "Pattern updated" });
          }}
        >
          Save patterns
        </Button>
        <Toaster {...args} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole("button", { name: "Save patterns" });
    await userEvent.click(opener);
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "Close" })).toHaveLength(2),
    );
    await userEvent.tab();
    const [firstClose] = canvas.getAllByRole("button", { name: "Close" });
    await expect(firstClose).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    /* The newest sits on top of a bottom stack, so the first close button is its. */
    await waitFor(() =>
      expect(canvas.queryByText("Pattern updated")).toBeNull(),
    );
    await expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

/** `toast.dismiss` plays the exit before the toast goes, as the close button does. */
export const DismissPlaysTheExit: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "leaving", title: "Pattern saved" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Pattern saved")).toBeVisible(),
    );
    toast.dismiss("leaving");
    /* Still on screen, playing its exit, rather than gone on the same frame. */
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-slot="toast"]')).toHaveClass(
        "animate-scale-out",
      ),
    );
    await waitFor(() => expect(canvas.queryByText("Pattern saved")).toBeNull());
  },
};

/** Escape closes the toast that holds focus. */
export const EscapeClosesTheFocusedToast: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "esc", title: "Pattern saved" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const close = await canvas.findByRole("button", { name: "Close" });
    close.focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByText("Pattern saved")).toBeNull());
  },
};

/** F6 moves focus into the stack from anywhere on the page; with `hotkey={false}` it doesn't. */
export const HotkeyReachesTheStack: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "hotkey", title: "Pattern saved" });
      return () => toast.dismiss();
    }, []);
    return (
      <>
        <Button>Somewhere on the page</Button>
        <Toaster {...args} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const close = await canvas.findByRole("button", { name: "Close" });
    canvas.getByRole("button", { name: "Somewhere on the page" }).focus();
    await userEvent.keyboard("{F6}");
    await expect(close).toHaveFocus();
  },
};

/** With `hotkey={false}`, F6 leaves focus where it was. */
export const HotkeyCanBeTurnedOff: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0, hotkey: false },
  render: HotkeyReachesTheStack.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("button", { name: "Close" });
    const button = canvas.getByRole("button", {
      name: "Somewhere on the page",
    });
    button.focus();
    await userEvent.keyboard("{F6}");
    await expect(button).toHaveFocus();
  },
};

/** `toast.promise` shows the loading words while the task runs, then the success words in the same toast. */
export const PromiseFollowsTheTask: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      void toast.promise(new Promise((resolve) => setTimeout(resolve, 300)), {
        /* An id, so a second run of the effect replaces the toast rather than stacking. */
        loading: { id: "upload", title: "Uploading the photo…" },
        success: { title: "Photo uploaded" },
        error: { title: "The photo didn't upload" },
      });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Uploading the photo…")).toBeVisible(),
    );
    await waitFor(() =>
      expect(canvas.getByText("Photo uploaded")).toBeVisible(),
    );
    await expect(canvas.queryByText("Uploading the photo…")).toBeNull();
    /* One toast changed in place, not a second one added. */
    await expect(canvas.getAllByText("Photo uploaded")).toHaveLength(1);
  },
};

/** Showing a toast again with the same id restarts its time, so a repeated "Saved" doesn't vanish at once. */
export const ReplacingRestartsTheTime: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 600 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "saved", title: "Pattern saved" });
      const again = setTimeout(
        () => toast({ id: "saved", title: "Pattern saved" }),
        400,
      );
      return () => {
        clearTimeout(again);
        toast.dismiss();
      };
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Pattern saved")).toBeVisible(),
    );
    /* Past the first toast's time, but inside the second's. */
    await new Promise((resolve) => setTimeout(resolve, 750));
    await expect(canvas.getByText("Pattern saved")).toBeVisible();
    await waitFor(
      () => expect(canvas.queryByText("Pattern saved")).toBeNull(),
      {
        timeout: 3000,
      },
    );
  },
};

/** In right-to-left `bottom-end` sits at the left of the screen, with the close button at each toast's left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { duration: 0, toasts: SAMPLE.slice(0, 1) },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Notifications" });
    const box = region.getBoundingClientRect();
    const viewport = canvasElement.ownerDocument.documentElement.clientWidth;
    await expect(box.left).toBeLessThan(viewport - box.right);
    const title = canvas.getByText("Pattern published").getBoundingClientRect();
    const close = canvas
      .getByRole("button", { name: "Close" })
      .getBoundingClientRect();
    await expect(close.right).toBeLessThanOrEqual(title.left);
  },
};
