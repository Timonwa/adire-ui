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

/* Stands in for the browser's scroll, so a story can see whether the alert asked for one. */
const stubScrollIntoView = () => {
  const scroll = spyOn(Element.prototype, "scrollIntoView").mockImplementation(
    () => {},
  );
  return () => scroll.mockRestore();
};

const alertRef = createRef<HTMLDivElement>();

/* The vertical center of an element's first line of text, from its own line height. */
const firstLineCenter = (element: Element) =>
  element.getBoundingClientRect().top +
  parseFloat(getComputedStyle(element).lineHeight) / 2;

const centerOf = (element: Element) => {
  const { top, height } = element.getBoundingClientRect();
  return top + height / 2;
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
      <Button onClick={() => setIsSaved(true)}>Save pattern</Button>
      {isSaved && (
        <Alert live="polite" tone="success">
          Indigo Wax was saved.
        </Alert>
      )}
    </div>
  );
}

function ClosesItself() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <Button variant="outline" tone="neutral">
        Earlier pattern
      </Button>
      {isOpen && (
        <Alert tone="warning" onOpenChange={setIsOpen}>
          Two patterns share a name.
        </Alert>
      )}
      <Button variant="outline" tone="neutral">
        Rename patterns
      </Button>
    </div>
  );
}

/**
 * A message about the thing beside it, not about the page: that is what separates an
 * alert from a banner.
 */
export const Default: Story = {};

/** Each look in one tone, from the loudest to an outline. */
export const Variants: Story = {
  args: { tone: "info" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {ALERT_VARIANTS.map((variant) => (
        <Alert {...args} key={variant} variant={variant} title={variant} />
      ))}
    </div>
  ),
};

/**
 * Each tone. The four that mean something bring an icon of their own; `primary`,
 * `secondary` and `neutral` don't.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {TONES.map((tone) => (
        <Alert {...args} key={tone} tone={tone} title={tone} />
      ))}
    </div>
  ),
};

/** Each size sets the padding, the icon and the text together. Match what the alert sits in. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Alert {...args} key={size} size={size} title={size} />
      ))}
    </div>
  ),
};

/** The corners, from square to round. `none` sits flush inside a card or a table. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <Alert {...args} key={radius} radius={radius} title={radius} />
      ))}
    </div>
  ),
};

/** A title that says what happened, and words that say what to do about it. */
export const WithTitle: Story = {
  args: {
    title: "Payment failed",
    tone: "danger",
    children:
      "Your card was declined, so the cloth isn't reserved. Try another card.",
  },
};

/**
 * `headingLevel` makes the title a real heading. Leave it out for an ordinary alert,
 * which has no place in the page's outline.
 */
export const TitleAsHeading: Story = {
  args: {
    title: "The market closes early today",
    headingLevel: 3,
    tone: "warning",
  },
};

/** The way out, next to the problem. Keep to two actions, so the message stays quick to read. */
export const WithActions: Story = {
  args: {
    tone: "warning",
    title: "Your stall is almost full",
    children: "There's room for two more patterns.",
    actions: (
      <>
        <Button size="sm" tone="warning">
          Get a bigger stall
        </Button>
        <Button size="sm" variant="ghost" tone="warning">
          Manage patterns
        </Button>
      </>
    ),
  },
};

/** Buttons take the alert's tone unless they set their own. */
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

/** Anything can take the icon's place. */
export const WithYourOwnIcon: Story = {
  args: {
    tone: "primary",
    icon: <span className="text-lg leading-none">🎉</span>,
    children: "You have a place at Saturday's workshop.",
  },
};

/** `icon={false}` drops the icon, for a short message that's clear without one. */
export const WithoutIcon: Story = {
  args: { icon: false, tone: "success", children: "Pattern saved." },
};

/** Read by a screen reader when it's next free, for a result such as a saved change. */
export const AnnouncedPolitely: Story = {
  args: { live: "polite", tone: "success", children: "Stall updated." },
};

/** Read at once, over whatever is being read. Use it rarely, for an error that can't wait. */
export const AnnouncedAssertively: Story = {
  args: {
    live: "assertive",
    tone: "danger",
    children: "Your order didn't go through. Try again.",
  },
};

/** A close button, for a message the reader can do without. Leave it off when they need to act. */
export const Dismissible: Story = {
  args: { title: "Heads up", tone: "warning" },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(true);
    return <>{isOpen && <Alert {...args} onOpenChange={setIsOpen} />}</>;
  },
};

/** `className` styles the alert, here with a bar down its side. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-md rounded-none border-0 border-s-4 border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-800 dark:text-violet-200",
  },
};

/** `headingLevel` makes the title a heading of that level for a screen reader. */
export const NamesTheTitleAsAHeading: Story = {
  ...TitleAsHeading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "The market closes early today",
      }),
    ).toBeVisible();
  },
};

/**
 * A danger alert stays where it is unless it has `reveal`, so an error already on the page
 * at load, or on a navigation back, never jumps the page. With `reveal`, it scrolls itself
 * into view.
 */
export const ActionsDangerScrollsOnlyWithReveal: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="danger">
        The pattern could not be saved.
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
export const ActionsOnlyRevealedAlertsScroll: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="info">
        The night market is open.
      </Alert>
      <Alert {...args} tone="info" reveal>
        Two patterns were renamed.
      </Alert>
    </div>
  ),
  beforeEach: stubScrollIntoView,
  play: async () => {
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
  },
};

/** Pressing the close button calls `onOpenChange` once. */
export const ActionsCloseReportsOnce: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole("button", { name: "Close" });
    await userEvent.click(dismiss);
    await expect(args.onOpenChange).toHaveBeenCalledOnce();
  },
};

/** The dismiss control is reachable and fires from the keyboard, not just a click. */
export const KeyboardCloses: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A ref reaches the alert, and a revealed alert still scrolls itself into view. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    tone: "danger",
    reveal: true,
    children: "The pattern could not be saved.",
  },
  render: (args) => <Alert {...args} ref={alertRef} />,
  beforeEach: stubScrollIntoView,
  play: async ({ canvasElement }) => {
    await expect(alertRef.current).toBe(canvasElement.firstElementChild);
    await expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
  },
};

/**
 * Closing the alert takes its focused button with it, so focus moves to the next
 * control after it rather than falling to the page.
 */
export const FocusMovesOnWhenItCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ClosesItself />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Close" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText("Two patterns share a name.")).toBeNull();
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Rename patterns" }),
      ).toHaveFocus(),
    );
  },
};

/** "off" renders no live region, which is right for an alert already on the page. */
export const AnnouncementsStayQuietByDefault: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/**
 * An announcing alert mounts its region empty and its words arrive one commit later:
 * a region that arrives already full is often read by no screen reader.
 */
export const AnnouncementsWordsArriveAfterTheRegion: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SavesOnPress />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save pattern" }));
    const status = await canvas.findByRole("status");
    await waitFor(() =>
      expect(status).toHaveTextContent("Indigo Wax was saved."),
    );
    await expect(changedInside(status)).toBe(true);
  },
};

/**
 * A danger alert with `reveal` and no `live` set interrupts, as an error after a submit
 * should; without `reveal` it stays quiet, like any alert already on the page.
 */
export const AnnouncementsRevealedDangerInterrupts: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Alert {...args} tone="danger">
        The pattern could not be saved.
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

/** `live="polite"` puts the message in a status region, so it's read when the screen reader is next free. */
export const AnnouncementsPoliteIsAStatus: Story = {
  ...AnnouncedPolitely,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Stall updated.",
    );
  },
};

/** `live="assertive"` puts the message in an alert region, so it's read at once. */
export const AnnouncementsAssertiveIsAnAlert: Story = {
  ...AnnouncedAssertively,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
};

/** A button that sets its own tone keeps it; one that doesn't takes the alert's. */
export const StatesButtonsOwnToneWins: Story = {
  tags: ["behavior", "!autodocs"],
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
 * At every size the icon and the dismiss button center on the first line of text, and
 * stay on it when the message wraps or a title leads.
 */
export const LayoutIconCentersOnTheFirstLine: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The message passed as children shows on the page. */
export const LayoutShowsItsMessage: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your changes were saved.")).toBeVisible();
  },
};

/** In right-to-left the icon sits at the right of the words and the close button at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
