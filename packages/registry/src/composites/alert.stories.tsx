import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { ALERT_VARIANTS, Alert } from "@/ui/composites/alert";
import { Button } from "@/ui/base/button";
import { LIVE_LEVELS, RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Feedback/Alert",
  component: Alert,
  args: {
    children: "Your changes were saved.",
    variant: "soft",
    tone: "info",
    size: "md",
    radius: "lg",
  },
  argTypes: {
    title: {
      control: "text",
      description: "A bold lead line above the message",
    },
    headingLevel: {
      control: "select",
      options: [undefined, 2, 3, 4, 5, 6],
      description:
        "Renders the title as a heading at this level; leave it unset for most alerts",
    },
    variant: {
      control: "select",
      options: [...ALERT_VARIANTS],
      description:
        "How strongly the alert is painted: a fill, a tint or a border",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family; the status tones also bring an icon",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, gaps, text and icon size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from none to full",
    },
    live: {
      control: "select",
      options: [...LIVE_LEVELS],
      description:
        "How a screen reader announces the alert when it appears; danger alerts default to assertive",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name",
    },
    children: { control: "text", description: "The message" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A message about the thing beside it, not about the page: that is what separates an
 * alert from a banner.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your changes were saved.")).toBeVisible();
  },
};

/** A title carries the outcome and the body carries what to do about it. */
export const WithTitle: Story = {
  args: {
    title: "Payment failed",
    tone: "danger",
    children: "The card was declined. Try another card or contact your bank.",
  },
};

/**
 * The title becomes a real heading only when asked, so an ordinary alert leaves
 * the page's heading outline alone.
 */
export const TitleAsHeading: Story = {
  args: { title: "Scheduled maintenance", headingLevel: 3, tone: "warning" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Scheduled maintenance" }),
    ).toBeVisible();
  },
};

/** Confirmations and results, announced without interrupting. */
export const AnnouncedPolitely: Story = {
  args: { live: "polite", tone: "success", children: "Profile updated." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Profile updated.",
    );
  },
};

/** Errors that must interrupt. Use it sparingly. */
export const AnnouncedAssertively: Story = {
  args: {
    live: "assertive",
    tone: "danger",
    children: "Session expired. Sign in again to continue.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
};

/**
 * Dismissible only when the message is not load-bearing: nothing the reader must act
 * on should be closable.
 */
export const Dismissible: Story = {
  args: { onOpenChange: fn(), title: "Heads up", tone: "warning" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole("button", { name: "Close" });
    await userEvent.click(dismiss);
    await expect(args.onOpenChange).toHaveBeenCalledOnce();
  },
};

/**
 * The way out, next to the problem. Two actions at most, or the message stops being
 * scannable.
 */
export const WithActions: Story = {
  args: {
    tone: "warning",
    title: "Registry almost full",
    children: "92% of your palette slots are used.",
    actions: (
      <>
        <Button size="sm" tone="warning">
          Upgrade
        </Button>
        <Button size="sm" variant="ghost" tone="warning">
          Manage palettes
        </Button>
      </>
    ),
  },
};

/** Any node can replace the icon; pass `icon={false}` to drop it entirely. */
export const CustomIcon: Story = {
  args: {
    tone: "primary",
    icon: <span className="text-lg leading-none">🎉</span>,
    children: "You are on the early access list.",
  },
};

/**
 * Without the icon, for a short confirmation that does not need a glyph to be
 * understood.
 */
export const WithoutIcon: Story = {
  args: { icon: false, tone: "success", children: "Saved." },
};

/**
 * The full variant × tone matrix. Only the four semantic tones carry a default
 * icon: primary, secondary and neutral have no meaning of their own to signal.
 */
export const VariantsAndTones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {ALERT_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.5rem" }}>
          {TONES.map((tone) => (
            <Alert {...args} key={tone} variant={variant} tone={tone}>
              {`${variant} · ${tone}`}
            </Alert>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Padding, icon and text together. Match the density of what the alert sits inside. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Alert {...args} key={size} size={size} onOpenChange={fn()}>
          {`Size ${size}`}
        </Alert>
      ))}
    </div>
  ),
};

/** Rounding; none makes it sit flush inside a card or a table. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <Alert {...args} key={radius} radius={radius}>
          {`Radius ${radius}`}
        </Alert>
      ))}
    </div>
  ),
};

/**
 * Buttons in the actions take the alert's tone unless they set their own, so the
 * actions read as part of the alert without repeating its tone on each.
 */
export const ActionsTakeTheTone: Story = {
  args: {
    tone: "danger",
    title: "Payment failed",
    children: "The card was declined by the bank.",
    reveal: false,
    actions: (
      <>
        <Button size="sm">Try again</Button>
        <Button size="sm" variant="ghost">
          Use another card
        </Button>
      </>
    ),
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** "off" renders no live region, which is right for an alert already on the page. */
export const NotAnnouncedByDefault: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/** The dismiss control is reachable and fires from the keyboard, not just a click. */
export const KeyboardDismisses: Story = {
  args: { onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole("button", { name: "Close" });
    dismiss.focus();
    await expect(dismiss).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onOpenChange).toHaveBeenCalled();
    /* The caller kept the alert, so focus stays where it was. */
    await expect(dismiss).toHaveFocus();
  },
};

/* Stands in for the browser's scroll, so a story can see whether the alert asked for one. */
const stubScrollIntoView = () => {
  const scroll = spyOn(Element.prototype, "scrollIntoView").mockImplementation(
    () => {},
  );
  return () => scroll.mockRestore();
};

/**
 * A danger alert stays where it is unless it has `reveal`, so an error already on the page
 * at load, or on a navigation back, never jumps the page. With `reveal`, it scrolls itself
 * into view.
 */
export const DangerScrollsOnlyWithReveal: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="danger">
        The palette could not be saved.
      </Alert>
      <Alert {...args} tone="danger" reveal>
        The order could not be placed.
      </Alert>
    </div>
  ),
  beforeEach: stubScrollIntoView,
  play: async () => {
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
      behavior: "instant",
    });
  },
};

/** Other tones stay where they are unless they ask to be revealed. */
export const OnlyRevealedAlertsScroll: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="info">
        Nightly backup finished.
      </Alert>
      <Alert {...args} tone="info" reveal>
        Two swatches were renamed.
      </Alert>
    </div>
  ),
  beforeEach: stubScrollIntoView,
  play: async () => {
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
  },
};

/** A button that sets its own tone keeps it; one that doesn't takes the alert's. */
export const ButtonsOwnToneWins: Story = {
  args: {
    tone: "danger",
    reveal: false,
    children: "The card was declined by the bank.",
    actions: (
      <>
        <Button size="sm">Try again</Button>
        <Button size="sm" tone="neutral">
          Cancel order
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Try again" })).toHaveClass(
      "bg-danger",
    );
    await expect(
      canvas.getByRole("button", { name: "Cancel order" }),
    ).not.toHaveClass("bg-danger");
  },
};

/**
 * A danger alert with `reveal` and no `live` set interrupts, as an error after a submit
 * should; without `reveal` it stays quiet, like any alert already on the page.
 */
export const RevealedDangerAnnouncesAssertively: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="danger">
        The palette could not be saved.
      </Alert>
      <Alert {...args} tone="danger" reveal>
        The order could not be placed.
      </Alert>
    </div>
  ),
  beforeEach: stubScrollIntoView,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const alerts = await canvas.findAllByRole("alert");
    await expect(alerts).toHaveLength(1);
    await expect(alerts[0]).toHaveTextContent("The order could not be placed.");
  },
};

const alertRef = createRef<HTMLDivElement>();

/** A ref reaches the alert, and a revealed alert still scrolls itself into view. */
export const RefReachesTheAlert: Story = {
  args: {
    tone: "danger",
    reveal: true,
    children: "The palette could not be saved.",
  },
  render: (args) => <Alert {...args} ref={alertRef} />,
  beforeEach: stubScrollIntoView,
  play: async ({ canvasElement }) => {
    await expect(alertRef.current).toBe(canvasElement.firstElementChild);
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
  },
};

/* The vertical center of an element's first line of text, from its own line height. */
const firstLineCenter = (element: Element) =>
  element.getBoundingClientRect().top +
  parseFloat(getComputedStyle(element).lineHeight) / 2;

const centerOf = (element: Element) => {
  const { top, height } = element.getBoundingClientRect();
  return top + height / 2;
};

/**
 * At every size the icon and the dismiss button center on the first line of text, and
 * stay on it when the message wraps or a title leads.
 */
export const IconCentersOnTheFirstLine: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {SIZES.map((size) => (
        <Alert {...args} key={size} size={size} onOpenChange={fn()}>
          {`Size ${size}`}
        </Alert>
      ))}
      <Alert {...args} title="Indigo batch delayed" onOpenChange={fn()}>
        The dyers need two more days for the second dip. The market stall opens
        on Saturday with the first batch only.
      </Alert>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const alerts = canvasElement.querySelectorAll('[data-slot="alert"]');
    await expect(alerts).toHaveLength(SIZES.length + 1);
    for (const alert of alerts) {
      const body = alert.querySelector('[data-slot="alert-body"]');
      const firstLine = body?.firstElementChild;
      const icon = alert.querySelector("svg");
      const dismiss = alert.querySelector("button");
      if (!body || !firstLine || !icon || !dismiss)
        throw new Error("Alert parts missing");
      const lineCenter = firstLineCenter(firstLine);
      await expect(Math.abs(centerOf(icon) - lineCenter)).toBeLessThan(0.75);
      await expect(Math.abs(centerOf(dismiss) - lineCenter)).toBeLessThan(0.75);
    }
    /* With a title and a wrapped message, the icon stays on the first line, not the middle. */
    const tall = alerts[alerts.length - 1];
    const tallBody = tall?.querySelector('[data-slot="alert-body"]');
    const tallIcon = tall?.querySelector("svg");
    if (!tallBody || !tallIcon) throw new Error("Alert parts missing");
    await expect(
      Math.abs(centerOf(tallIcon) - centerOf(tallBody)),
    ).toBeGreaterThan(10);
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

function SavesOnPress() {
  const [isSaved, setIsSaved] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <Button onClick={() => setIsSaved(true)}>Save palette</Button>
      {isSaved && (
        <Alert live="polite" tone="success">
          Indigo Wax was saved.
        </Alert>
      )}
    </div>
  );
}

/**
 * An announcing alert mounts its region empty and its words arrive one commit later:
 * a region that arrives already full is often read by no screen reader.
 */
export const WordsArriveAfterTheRegion: Story = {
  render: () => <SavesOnPress />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save palette" }));
    const status = await canvas.findByRole("status");
    await waitFor(() =>
      expect(status).toHaveTextContent("Indigo Wax was saved."),
    );
    await expect(changedInside(status)).toBe(true);
  },
};

function ClosesItself() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <Button variant="outline" tone="neutral">
        Earlier swatch
      </Button>
      {isOpen && (
        <Alert tone="warning" onOpenChange={setIsOpen}>
          Two swatches share a name.
        </Alert>
      )}
      <Button variant="outline" tone="neutral">
        Rename swatches
      </Button>
    </div>
  );
}

/**
 * Closing the alert takes its focused button with it, so focus moves to the next
 * control after it rather than falling to the page.
 */
export const ClosingKeepsFocusNearby: Story = {
  render: () => <ClosesItself />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Close" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText("Two swatches share a name.")).toBeNull();
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Rename swatches" }),
      ).toHaveFocus(),
    );
  },
};

/** In right-to-left the icon sits at the right of the words and the close button at the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { onOpenChange: fn(), tone: "info" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const alert = canvasElement.querySelector('[data-slot="alert"]')!;
    const icon = alert.querySelector("svg")!.getBoundingClientRect();
    const words = canvas
      .getByText("Your changes were saved.")
      .getBoundingClientRect();
    const close = canvas
      .getByRole("button", { name: "Close" })
      .getBoundingClientRect();
    await expect(icon.left).toBeGreaterThanOrEqual(words.right);
    await expect(close.right).toBeLessThanOrEqual(words.left);
  },
};
