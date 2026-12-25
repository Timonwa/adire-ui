import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Spinner } from "@/ui/base/spinner";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Spinner",
  component: Spinner,
  args: {
    tone: "primary",
    size: "md",
  },
  argTypes: {
    tone: {
      control: "select",
      options: [
        "auto",
        "primary",
        "secondary",
        "neutral",
        "success",
        "warning",
        "danger",
        "info",
      ],
      description:
        "The spinner's color; `auto` takes the surrounding text color, for a spinner inside a button or a line of text",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The spinner's diameter, from `xs` to `3xl`",
    },
    label: {
      control: "text",
      description:
        'Words a screen reader announces for the wait, in a `role="status"` region; leave it out inside a component that already announces',
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The bare spinner. On its own it is decoration: pass a label, or put it in a region
 * that announces the wait.
 */
export const Default: Story = {};

/** On its own with a label, announced as a status region. */
export const Labeled: Story = {
  args: { label: "Loading results" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A live region announces its CONTENT, not a name — the sr-only text is
		   what assistive tech reads when the spinner appears. */
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading results",
    );
  },
};

/** Every tone, plus `auto` taking its color from a colored parent. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {TONES.map((tone) => (
        <Spinner {...args} key={tone} tone={tone} />
      ))}
      <span style={{ color: "var(--color-accent-strong)" }}>
        <Spinner {...args} tone="auto" />
      </span>
    </div>
  ),
};

/** Diameter and stroke together, so the circle stays even at every step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Spinner {...args} key={size} size={size} />
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Without a label it is decoration, hidden from assistive technology, as inside a loading Button. */
export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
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

function ShowsOnPress() {
  const [isLoading, setIsLoading] = useState(false);
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Button onClick={() => setIsLoading(true)}>Load swatches</Button>
      {isLoading && <Spinner label="Loading swatches" />}
    </div>
  );
}

/**
 * A labeled spinner's status region mounts empty and its label arrives one commit
 * later: a region that arrives already full is often read by no screen reader.
 */
export const LabelArrivesAfterTheRegion: Story = {
  render: () => <ShowsOnPress />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Load swatches" }),
    );
    const status = await canvas.findByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("Loading swatches"));
    await expect(changedInside(status)).toBe(true);
  },
};

/** In right-to-left a spinner leading a line of text sits at its right, where it starts. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <p style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      <Spinner {...args} label="Loading swatches" />
      <span>Fetching the indigo swatches</span>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const spinner = canvas.getByRole("status").getBoundingClientRect();
    const text = canvas
      .getByText("Fetching the indigo swatches")
      .getBoundingClientRect();
    await expect(spinner.left).toBeGreaterThanOrEqual(text.right);
  },
};
