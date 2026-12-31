import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { ErrorState } from "@/ui/composites/error-state";
import { LIVE_LEVELS, RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/ui/composites/state-shared";

const meta = {
  title: "Composites/Feedback/ErrorState",
  component: ErrorState,
  argTypes: {
    title: {
      control: "text",
      description: "The panel's lead line: what failed",
    },
    description: {
      control: "text",
      description: "The sentence under the title: what to do next",
    },
    details: {
      control: "text",
      description:
        "A stack trace or request id, in a closed disclosure; text gets a copy button",
    },
    labels: {
      control: "object",
      description:
        "The panel's words, to replace any of the English defaults, such as for translation",
    },
    onRetry: {
      control: false,
      description: "Shows a retry button and runs when it's pressed",
    },
    retrying: {
      control: "boolean",
      description:
        "Shows the retry button's spinner and ignores presses while the retry runs",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, gaps, text and badge size together",
    },
    variant: {
      control: "inline-radio",
      options: [...STATE_VARIANTS],
      description:
        "Whether the panel draws a box: none, a border or a dashed border",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The box's corners, for the outline and dashed variants",
    },
    live: {
      control: "inline-radio",
      options: [...LIVE_LEVELS],
      description:
        "How a screen reader announces the title and description when the panel appears",
    },
    headingLevel: {
      control: "select",
      options: [undefined, 2, 3, 4, 5, 6],
      description: "Renders the title as a heading at this level",
    },
    icon: {
      control: false,
      description: "The icon inside the badge, or false for no badge",
    },
    media: {
      control: false,
      description: "An illustration or icon in place of the badge",
    },
    actions: {
      control: false,
      description: "Buttons or links after the retry button",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ErrorState>;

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

const STACK =
  "TypeError: dye pot 7 reported no indigo (batch 2024-03)\n  at mixBatch (pot.ts:88:11)\n  at dyeCloth (cloth.ts:41:5)";

function FailsOnPress({ onRetry }: { onRetry?: () => void }) {
  const [isFailed, setIsFailed] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button onClick={() => setIsFailed(true)}>Load the dye log</Button>
      {isFailed && (
        <ErrorState
          title="The dye log didn't load"
          onRetry={onRetry}
          details={STACK}
        />
      )}
    </div>
  );
}

/** An icon and words of its own, before you add yours. */
export const Default: Story = {};

/** Each look: no box, a border, or a dashed border that reads as a space waiting to be filled. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {STATE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <ErrorState {...args} variant={variant} live="off" />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the icon, the text and the padding together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <ErrorState {...args} size={size} variant="outline" live="off" />
        </div>
      ))}
    </div>
  ),
};

/** The corners of the box, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
      }}
    >
      {RADIUS_STEPS.map((radius) => (
        <ErrorState
          {...args}
          key={radius}
          radius={radius}
          variant="outline"
          live="off"
          title={radius}
          description={undefined}
        />
      ))}
    </div>
  ),
};

/** Say what failed when you know, with an icon to match. */
export const WithYourOwnWordsAndIcon: Story = {
  args: {
    title: "You're offline",
    description: "We couldn't reach the server. Check your connection.",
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
        <path d="M12 20h.01" />
        <path d="M8.5 16.429a5 5 0 0 1 7 0" />
        <path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
        <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
        <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
        <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
        <path d="m2 2 20 20" />
      </svg>
    ),
  },
};

/** Pass your error boundary's reset as `onRetry`, such as the `reset` a Next.js `error.tsx` receives. */
export const WithRetry: Story = {
  args: { onRetry: fn() },
};

/** Retry sits first; anything else you pass follows it. */
export const WithRetryAndOtherActions: Story = {
  args: {
    onRetry: fn(),
    actions: (
      <Button variant="ghost" tone="neutral" href="/support">
        Contact support
      </Button>
    ),
  },
};

/** The technical details, closed at first, with a button to copy them for a bug report. */
export const WithDetails: Story = {
  args: {
    details:
      "TypeError: Cannot read properties of undefined (reading 'total')\n  at ItemList (items.tsx:42:19)",
    onRetry: fn(),
  },
};

/** Details that aren't plain text have nothing to copy, so there's no Copy button. */
export const WithDetailsAsNodes: Story = {
  args: {
    details: (
      <List size="xs">
        <ListItem>Request 8f21c0</ListItem>
        <ListItem>Region eu-west-1</ListItem>
      </List>
    ),
  },
};

/** Your own content under the words, such as a link to the help page, alongside the details. */
export const WithYourOwnContent: Story = {
  args: {
    details: "Request id: 7f3c-indigo",
    children: (
      <Link href="/help" variant="underline">
        Read the help page
      </Link>
    ),
  },
};

/**
 * Read at once, over whatever is being read. Use it only for a failure that stops the
 * reader's work.
 */
export const AnnouncedAssertively: Story = {
  args: { live: "assertive" },
};

/** While the retry runs, the retry button shows its spinner and stays focusable. */
export const Retrying: Story = {
  args: { onRetry: fn(), retrying: true },
};

/** `className` styles the panel, here with a warm gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "mx-auto max-w-md rounded-3xl bg-linear-to-r from-red-500/20 to-orange-500/20 py-12",
  },
};

/** Pressing Try again calls `onRetry` once. */
export const ActionsRetryReportsOnce: Story = {
  ...WithRetry,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};

/** The details are hidden until their title is pressed, then show with a Copy button. */
export const ActionsShowTheDetails: Story = {
  ...WithDetails,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/TypeError/)).not.toBeVisible();
    await userEvent.click(canvas.getByText("Error details"));
    await expect(canvas.getByText(/TypeError/)).toBeVisible();
    // The stack is written to be passed on, so it is reachable to copy.
    await expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible();
  },
};

/** Retry is reachable by Tab and fires on Enter, so a failed page is recoverable
 * without a mouse. */
export const KeyboardRetries: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onRetry: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const retry = canvas.getByRole("button", { name: "Try again" });
    await expect(retry).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onRetry).toHaveBeenCalled();
  },
};

/**
 * The details box is a named stop in the tab order, so a long stack scrolls by keyboard
 * as well as by pointer, with a visible focus ring.
 */
export const KeyboardScrollsTheDetails: Story = {
  tags: ["behavior", "!autodocs"],
  args: { details: STACK.repeat(6) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Error details"));
    await userEvent.tab();
    const box = canvas.getByRole("region", { name: "Error details" });
    await expect(box).toHaveFocus();
    await expect(box.scrollHeight).toBeGreaterThan(box.clientHeight);
    await expect(getComputedStyle(box).outlineStyle).toBe("solid");
  },
};

/**
 * Only the title and description are the live region, and they arrive one commit after
 * it mounts, so screen readers announce the failure without the retry button or the
 * details.
 */
export const AnnouncementsReadOnlyTheWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onRetry: fn() },
  render: ({ onRetry }) => <FailsOnPress onRetry={onRetry} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Load the dye log" }),
    );
    /* The panel's own status; the details hold the copy button's. */
    await waitFor(() =>
      expect(canvas.getAllByRole("status")[0]).toHaveTextContent(
        "The dye log didn't load",
      ),
    );
    const status = canvas.getAllByRole("status")[0]!;
    await expect(changedInside(status)).toBe(true);
    await expect(within(status).queryByRole("button")).toBeNull();
    await expect(status).not.toHaveTextContent("Error details");
  },
};

/**
 * Copying the details is announced through a polite status beside the button, since a
 * focused button's changed label is not reliably read out.
 */
export const AnnouncementsSayItsCopied: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    details: "TypeError: dye pot 7 reported no indigo (batch 2024-03)",
  },
  beforeEach: () => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue(
      undefined,
    );
    return () => writeText.mockRestore();
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Error details"));
    const copyButton = canvas.getByRole("button", { name: "Copy" });
    /* The status beside the button, not the panel's own. */
    const box = copyButton.parentElement;
    if (!box) throw new Error("The copy button has no container");
    const status = within(box).getByRole("status");
    await expect(status).toHaveTextContent("");
    /* Not inside the panel's own region, so "Copied" is announced once. */
    await expect(
      status.parentElement?.closest(
        '[role="status"], [role="alert"], [aria-live]',
      ),
    ).toBeNull();
    await userEvent.click(copyButton);
    await expect(status).toHaveTextContent("Copied");
  },
};

/** The failure is in a status region without being asked, so it's read when the screen reader is next free. */
export const AnnouncementsPoliteByDefault: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Polite by default: a failure that replaces content is worth announcing. */
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Something went wrong",
    );
  },
};

/** `live="assertive"` puts the failure in an alert region, so it's read at once. */
export const AnnouncementsAssertiveIsAnAlert: Story = {
  ...AnnouncedAssertively,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Something went wrong",
    );
  },
};

/** A retrying button ignores presses and says it's busy, and a ready one runs the retry. */
export const StatesRetryingIgnoresPresses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onRetry: fn(), retrying: true },
  play: async ({ args, canvasElement }) => {
    const retry = within(canvasElement).getByRole("button", {
      name: /Try again/,
    });
    await expect(retry).toHaveAttribute("aria-busy", "true");
    await userEvent.click(retry);
    await expect(args.onRetry).not.toHaveBeenCalled();
  },
};

/** Content you pass as children renders, beside the details, rather than being replaced by them. */
export const LayoutKeepsYourContent: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    details: "Request id: 7f3c-indigo",
    children: <a href="/help">Read the help page</a>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Read the help page" }),
    ).toBeVisible();
    await expect(canvas.getByText("Error details")).toBeVisible();
  },
};

/** Details that aren't plain text open like any others, with no Copy button. */
export const LayoutNoCopyWithoutText: Story = {
  ...WithDetailsAsNodes,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Error details"));
    await expect(canvas.getByText("Request 8f21c0")).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Copy" }),
    ).not.toBeInTheDocument();
  },
};

/** In right-to-left the copy button sits at the left of the details box, its end. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { details: STACK },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Error details"));
    const box = canvas
      .getByRole("region", { name: "Error details" })
      .getBoundingClientRect();
    const copy = canvas
      .getByRole("button", { name: "Copy" })
      .getBoundingClientRect();
    await expect(copy.left - box.left).toBeLessThan(box.right - copy.right);
    await expect(copy.right).toBeLessThan(box.left + box.width / 2);
  },
};
