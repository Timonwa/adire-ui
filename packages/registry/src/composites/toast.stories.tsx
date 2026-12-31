import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  TOAST_POSITIONS,
  TOAST_TONES,
  Toaster,
  toast,
  type Toast,
  type ToastPosition,
} from "@/ui/composites/toast";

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
      options: [...TOAST_POSITIONS],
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

/** A short message in the corner. One Toaster in your app shows every toast that `toast()` sends. */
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
};

/** Each tone, for how something turned out. */
export const Tones: Story = {
  args: {
    duration: 0,
    max: TOAST_TONES.length,
  },
  render: function Render(args) {
    const [toasts, setToasts] = useState<Toast[]>(
      TOAST_TONES.map((tone) => ({ id: tone, tone, title: tone })),
    );
    return (
      <Toaster
        {...args}
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((shown) => shown.filter((item) => item.id !== id))
        }
      />
    );
  },
};

/** A toast with a button stays until it's closed, so there's time to press it. */
export const WithAnAction: Story = {
  render: function Render(args) {
    const [isShown, setIsShown] = useState(true);
    const undo: Toast = {
      id: "undo",
      title: "Pattern archived",
      description: "Buyers can't order Indigo Wax any more.",
      action: (
        <Button
          size="xs"
          variant="outline"
          tone="neutral"
          onClick={() => setIsShown(false)}
        >
          Undo
        </Button>
      ),
    };
    return (
      <Toaster
        {...args}
        toasts={isShown ? [undo] : []}
        onDismiss={() => setIsShown(false)}
      />
    );
  },
};

/** Each place the stack can sit. Press one to see a toast there. */
export const Positions: Story = {
  parameters: { layout: "padded" },
  render: function Render(args) {
    const [position, setPosition] = useState<ToastPosition>("top-center");
    return (
      <>
        <div className="grid max-w-xl grid-cols-3 gap-2">
          {TOAST_POSITIONS.map((step) => (
            <Button
              key={step}
              variant="outline"
              tone="neutral"
              onClick={() => {
                setPosition(step);
                toast.success({ id: "position", title: step });
              }}
            >
              {step}
            </Button>
          ))}
        </div>
        <Toaster {...args} position={position} />
      </>
    );
  },
};

/** `max` is how many show at once, the newest first. Close one and the next one waiting takes its place. */
export const CappedStack: Story = {
  args: {
    duration: 0,
    max: 2,
  },
  render: function Render(args) {
    const [toasts, setToasts] = useState<Toast[]>(
      [1, 2, 3, 4, 5].map((count) => ({
        id: String(count),
        title: `Message ${count}`,
      })),
    );
    return (
      <Toaster
        {...args}
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((shown) => shown.filter((item) => item.id !== id))
        }
      />
    );
  },
};

/**
 * Toasts that arrive one after the other. Each leaves when its time is up, and the rest
 * close the gap.
 */
export const StacksOverTime: Story = {
  args: { toasts: undefined, onDismiss: undefined },
  render: function Render(args) {
    useEffect(() => {
      const arrivals: [string, string, Toast["tone"]][] = [
        ["Pattern published", "Indigo wax is live in your shop.", "success"],
        ["Colors saved", "Twelve colors, ready to publish.", "neutral"],
        [
          "Indigo is running low",
          "There's enough for two more cloths.",
          "warning",
        ],
        ["Publish failed", "The market is closed until six.", "danger"],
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

/** `className` styles the box that holds the toasts, here with rounder, tinted toasts. */
export const CustomClasses: Story = {
  args: {
    duration: 0,
    className:
      "max-w-md *:data-[slot=toast]:rounded-3xl *:data-[slot=toast]:bg-linear-to-r *:data-[slot=toast]:from-violet-100 *:data-[slot=toast]:to-fuchsia-100 dark:*:data-[slot=toast]:from-violet-950 dark:*:data-[slot=toast]:to-fuchsia-950",
  },
  render: function Render(args) {
    const [toasts, setToasts] = useState<Toast[]>(SAMPLE);
    return (
      <Toaster
        {...args}
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((shown) => shown.filter((item) => item.id !== id))
        }
      />
    );
  },
};

/**
 * The app keeps the toasts itself, with `toasts` and `onDismiss`. These two stay until
 * they're closed.
 */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: SAMPLE, duration: 0, onDismiss: fn() },
  render: function Render(args) {
    const [toasts, setToasts] = useState(args.toasts ?? []);
    return (
      <Toaster
        {...args}
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((shown) => shown.filter((item) => item.id !== id))
        }
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const published = canvas
      .getAllByRole("status")
      .find((item) => item.textContent?.includes("Pattern published"));
    await userEvent.click(
      within(published!).getByRole("button", { name: "Close" }),
    );
    await waitFor(() =>
      expect(canvas.queryByText("Pattern published")).toBeNull(),
    );
    await expect(canvas.getByText("Stall almost full")).toBeVisible();
  },
};

/** Closing a toast tells the app, which takes it off its list. */
export const ActionsReportAClosedToast: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: SAMPLE.slice(0, 1), duration: 0, onDismiss: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    /* Reported once the exit has played, not on the click. */
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledWith("1"));
  },
};

/** A toast with no button in it leaves once its time is up. */
export const ActionsLeaveWhenTimeIsUp: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A toast sent after the last one was closed by hand still leaves on time. */
export const ActionsNextOneStillLeaves: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Showing a toast again with the same id restarts its time, so a repeated "Saved" doesn't vanish at once. */
export const ActionsSendingItAgainRestartsTheTime: Story = {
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

/** `toast.dismiss` plays the exit before the toast goes, as the close button does. */
export const ActionsDismissPlaysTheExit: Story = {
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

/** `toast.promise` shows the loading words while the task runs, then the success words in the same toast. */
export const ActionsPromiseFollowsTheTask: Story = {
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

/** Dismissing by id closes that toast alone; with no id, every toast closes. */
export const ActionsDismissOneOrAll: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "one", title: "Pattern saved" });
      toast({ id: "two", title: "Photo uploaded" });
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("Photo uploaded")).toBeVisible(),
    );
    toast.dismiss("one");
    await waitFor(() => expect(canvas.queryByText("Pattern saved")).toBeNull());
    await expect(canvas.getByText("Photo uploaded")).toBeVisible();
    toast.dismiss();
    await waitFor(() =>
      expect(canvas.queryByText("Photo uploaded")).toBeNull(),
    );
  },
};

/** When the task fails, the toast says so, in words made from the error, and the other toasts stay as they were. */
export const ActionsPromiseSaysWhatFailed: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => {
      toast({ id: "saved", title: "Pattern saved" });
      const upload = toast.promise(
        new Promise<string>((_resolve, reject) =>
          setTimeout(() => reject(new Error("The photo is too large")), 100),
        ),
        {
          loading: { id: "failing", title: "Uploading the photo…" },
          success: (name) => ({ title: `${name} uploaded` }),
          error: (error) => ({
            title: error instanceof Error ? error.message : "Upload failed",
          }),
        },
      );
      /* The promise comes back for the app to handle; here there's nothing more to do. */
      upload.catch(() => {});
      return () => toast.dismiss();
    }, []);
    return <Toaster {...args} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByText("The photo is too large")).toBeVisible(),
    );
    await expect(canvas.queryByText("Uploading the photo…")).toBeNull();
    await expect(canvas.getByText("Pattern saved")).toBeVisible();
  },
};

/** Pressing the button sends a toast, and its close button takes it away. */
export const ActionsShowAndClose: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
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

/** Every toast is dismissible by keyboard alone. */
export const KeyboardCloses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: SAMPLE.slice(0, 1), duration: 0, onDismiss: fn() },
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

/** Escape closes the toast that holds focus. */
export const KeyboardEscapeClosesTheFocusedToast: Story = {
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
export const KeyboardF6ReachesTheStack: Story = {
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
    /* With another key held it's a different shortcut, so it's left alone. */
    await userEvent.keyboard("{Control>}{F6}{/Control}");
    await expect(close).not.toHaveFocus();
    await userEvent.keyboard("{F6}");
    await expect(close).toHaveFocus();
  },
};

/** With `hotkey={false}`, F6 leaves focus where it was. */
export const KeyboardF6CanBeTurnedOff: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0, hotkey: false },
  render: KeyboardF6ReachesTheStack.render,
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

/**
 * Closing a toast by keyboard moves focus to the next toast's close button, and closing
 * the last returns it to where it was before the stack, never to the page.
 */
export const FocusMovesOnWhenItCloses: Story = {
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

/** Timers hold while focus is inside the stack, so nothing vanishes mid-tab. */
export const FocusHoldsTheTimers: Story = {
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

/**
 * Closing one toast moves focus to the next, which waits while it has focus and leaves
 * once focus moves away.
 */
export const FocusMovingAwayLetsTheRestLeave: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * A named region holding a `status` per toast, never `alert`, which interrupts whatever
 * a screen reader is mid-sentence on. Something that must interrupt belongs in the page
 * beside what failed, not in a corner that leaves. The region itself isn't live, so no
 * toast is announced twice.
 */
export const AnnouncementsArePolite: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: SAMPLE, onDismiss: fn(), duration: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Notifications" });
    await expect(region).not.toHaveAttribute("aria-live");
    await expect(within(region).getAllByRole("status")).toHaveLength(2);
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/**
 * Each toast's status mounts empty and its words arrive one commit later, so screen
 * readers announce them; its close button isn't part of what is read.
 */
export const AnnouncementsWordsArriveAfterTheToast: Story = {
  tags: ["behavior", "!autodocs"],
  args: { toasts: undefined, onDismiss: undefined, duration: 0 },
  render: function Render(args) {
    useEffect(() => () => toast.dismiss(), []);
    return (
      <div style={{ padding: "1rem" }}>
        <Button onClick={() => toast({ title: "Pattern published" })}>
          Publish pattern
        </Button>
        <Toaster {...args} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish pattern" }),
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
 * With no exit animation (here switched off), animationend never comes, and a fallback
 * still takes the toast away instead of leaving it on screen for good.
 */
export const StatesLeavesWithoutAnAnimation: Story = {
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

/** Only as many toasts as the cap allows are on screen, with the newest among them. */
export const StatesCapKeepsTheNewest: Story = {
  ...CappedStack,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("status")).toHaveLength(2);
    /* The newest survive. */
    await waitFor(() => expect(canvas.getByText("Message 5")).toBeVisible());
    /* Closing one brings back the newest of those waiting. */
    const [first] = canvas.getAllByRole("button", { name: "Close" });
    await userEvent.click(first!);
    await waitFor(() => expect(canvas.queryByText("Message 5")).toBeNull());
    await expect(canvas.getByText("Message 3")).toBeInTheDocument();
    await expect(canvas.queryByText("Message 2")).toBeNull();
  },
};

/** The toast shows the button you give it. */
export const LayoutShowsItsAction: Story = {
  ...WithAnAction,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The toast scales in, so it is briefly transparent: wait for it to arrive. */
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Undo" })).toBeVisible(),
    );
  },
};

/** Each position puts the stack at its own edge and side of the screen. */
export const LayoutEachPositionSitsInItsPlace: Story = {
  ...Positions,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const root = canvasElement.ownerDocument.documentElement;
    const isRtl = root.dir === "rtl";
    const region = () =>
      canvas
        .getByRole("region", { name: "Notifications" })
        .getBoundingClientRect();
    for (const position of TOAST_POSITIONS) {
      await userEvent.click(canvas.getByRole("button", { name: position }));
      const [edge, side] = position.split("-");
      await waitFor(() => {
        const { left, right, top, bottom } = region();
        const gaps = { left, right: root.clientWidth - right };
        const isAtTop = top < window.innerHeight - bottom;
        expect(isAtTop).toBe(edge === "top");
        if (side === "center")
          expect(Math.abs(gaps.left - gaps.right)).toBeLessThan(2);
        else expect(gaps.left < gaps.right).toBe((side === "start") !== isRtl);
      });
    }
    toast.dismiss();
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
