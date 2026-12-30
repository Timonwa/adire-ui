import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  SPINNER_LABEL_PLACEMENTS,
  SPINNER_SIZES,
  SPINNER_SPEEDS,
  SPINNER_THICKNESSES,
  SPINNER_TONES,
  SPINNER_VARIANTS,
  Spinner,
} from "@/ui/base/spinner";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Spinner",
  component: Spinner,
  args: {
    tone: "primary",
    size: "md",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...SPINNER_VARIANTS],
      description: "The spinner's shape: a ring, dots or bars",
    },
    thickness: {
      control: "inline-radio",
      options: [...SPINNER_THICKNESSES],
      description: "How heavy the ring's line is",
    },
    speed: {
      control: "inline-radio",
      options: [...SPINNER_SPEEDS],
      description: "How fast the spinner moves",
    },
    loading: {
      control: "boolean",
      description:
        "With children, shows the spinner while true and the children once false",
    },
    tone: {
      control: "select",
      options: [...SPINNER_TONES],
      description:
        "The spinner's color; `auto` takes the surrounding text color, for a spinner inside a button or a line of text",
    },
    size: {
      control: "select",
      options: [...SPINNER_SIZES],
      description:
        "The spinner's size, from `xs` to `3xl`, or `text` to follow the font around it",
    },
    label: {
      control: "text",
      description:
        'Words a screen reader announces for the wait, in a `role="status"` region; leave it out inside a component that already announces',
    },
    showLabel: {
      control: "boolean",
      description: "Shows the label on screen, or “Loading…” with no label",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...SPINNER_LABEL_PLACEMENTS],
      description: "Where a visible label sits: under the spinner or after it",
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

/** The label on screen, under the spinner. With no words of your own, it reads “Loading…”. */
export const WithVisibleLabel: Story = {
  args: { showLabel: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    const label = status.querySelector('[data-slot="spinner-label"]');
    await expect(label).toBeVisible();
    await expect(label).toHaveTextContent("Loading…");
    /* One announced copy: the visible one is hidden from screen readers. */
    await expect(label).toHaveAttribute("aria-hidden", "true");
    const drawing = status.querySelector('[data-slot="spinner"]');
    await expect(label!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      drawing!.getBoundingClientRect().bottom,
    );
  },
};

/** Your own words, under the spinner or after it on one line. */
export const LabelPlacements: Story = {
  args: { label: "Loading swatches…", showLabel: true },
  render: (args) => (
    <div style={{ display: "flex", gap: "3rem", alignItems: "center" }}>
      {SPINNER_LABEL_PLACEMENTS.map((labelPlacement) => (
        <Spinner
          {...args}
          key={labelPlacement}
          labelPlacement={labelPlacement}
        />
      ))}
    </div>
  ),
};

/** A label for screen readers only, announced as a status region. */
export const Labeled: Story = {
  args: { label: "Loading results" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A live region announces its CONTENT, not a name — the sr-only text is
		   what assistive tech reads when the spinner appears. */
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading results",
    );
    await expect(
      canvasElement.querySelector('[data-slot="spinner-label"]'),
    ).toBeNull();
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

/** Diameter and stroke together, so the circle stays even at every step, and a visible label grows with it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Spinner {...args} key={size} size={size} />
      ))}
      {SIZES.map((size) => (
        <Spinner {...args} key={size} size={size} showLabel label={size} />
      ))}
    </div>
  ),
};

/** Every shape: a ring, dots and bars. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1.5rem" }}>
      {SPINNER_VARIANTS.map((variant) => (
        <Spinner {...args} key={variant} variant={variant} size="xl" />
      ))}
    </div>
  ),
};

/** The ring at every thickness. */
export const Thicknesses: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1.5rem" }}>
      {SPINNER_THICKNESSES.map((thickness) => (
        <Spinner {...args} key={thickness} thickness={thickness} size="xl" />
      ))}
    </div>
  ),
};

/** Sized to the text around it, inside a line. */
export const FollowsTheText: Story = {
  render: (args) => (
    <p style={{ fontSize: "1.5rem" }}>
      Dyeing the cloth <Spinner {...args} size="text" />
    </p>
  ),
};

/** Without a label it is decoration, hidden from assistive technology, as inside a loading Button. */
export const Decorative: Story = {
  tags: ["behavior", "!autodocs"],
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
  tags: ["behavior", "!autodocs"],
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

/** With children, the spinner stands in until `loading` turns false, then the children show. */
export const StandsInForContent: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [loading, setLoading] = useState(true);
    return (
      <div>
        <button type="button" onClick={() => setLoading(false)}>
          Finish loading
        </button>
        <Spinner loading={loading}>
          <p>Three patterns found</p>
        </Spinner>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Three patterns found")).toBeNull();
    await expect(
      canvasElement.querySelector('[data-slot="spinner"]'),
    ).not.toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish loading" }),
    );
    await expect(canvas.getByText("Three patterns found")).toBeVisible();
    await expect(
      canvasElement.querySelector('[data-slot="spinner"]'),
    ).toBeNull();
  },
};

/** In right-to-left, a label placed at the end sits left of the spinner. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { showLabel: true, labelPlacement: "end" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const drawing = canvasElement.querySelector('[data-slot="spinner"]');
    const label = canvasElement.querySelector('[data-slot="spinner-label"]');
    await expect(label!.getBoundingClientRect().right).toBeLessThanOrEqual(
      drawing!.getBoundingClientRect().left,
    );
  },
};
