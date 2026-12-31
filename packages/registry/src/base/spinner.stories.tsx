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
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Spinner",
  component: Spinner,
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
 * A spinner on its own is only a picture. Give it a label, or put it where something
 * else says what's loading.
 */
export const Default: Story = {};

/** Each shape: a ring, dots and bars. */
export const Variants: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SPINNER_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{variant}</p>
          <Spinner {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each tone. `auto` takes the color of the text around it. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SPINNER_TONES.map((tone) => (
        <div
          key={tone}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{tone}</p>
          <Spinner {...args} tone={tone} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the spinner's width and its line together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{size}</p>
          <Spinner {...args} size={size} />
        </div>
      ))}
    </div>
  ),
};

/** Each thickness of the ring. */
export const Thicknesses: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SPINNER_THICKNESSES.map((thickness) => (
        <div
          key={thickness}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{thickness}</p>
          <Spinner {...args} thickness={thickness} />
        </div>
      ))}
    </div>
  ),
};

/** Each speed. */
export const Speeds: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SPINNER_SPEEDS.map((speed) => (
        <div
          key={speed}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{speed}</p>
          <Spinner {...args} speed={speed} />
        </div>
      ))}
    </div>
  ),
};

/** The label on screen, under the spinner. With no words of your own, it reads “Loading…”. */
export const WithVisibleLabel: Story = {
  args: { showLabel: true },
};

/** Your own words, under the spinner or after it on one line. */
export const LabelPlacements: Story = {
  args: { label: "Loading swatches…", showLabel: true },
  render: (args) => (
    <div style={{ display: "flex", gap: "3rem", alignItems: "center" }}>
      {SPINNER_LABEL_PLACEMENTS.map((labelPlacement) => (
        <div
          key={labelPlacement}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{labelPlacement}</p>
          <Spinner {...args} labelPlacement={labelPlacement} />
        </div>
      ))}
    </div>
  ),
};

/** A label for screen readers only. */
export const WithHiddenLabel: Story = {
  args: { label: "Loading results" },
};

/** Sized to the text around it, inside a line. */
export const FollowsTheText: Story = {
  render: (args) => (
    <p style={{ fontSize: "1.5rem" }}>
      Dyeing the cloth <Spinner {...args} size="text" />
    </p>
  ),
};

/** `className` styles the spinner, here with a ring that fades from one color to the next. */
export const CustomClasses: Story = {
  args: {
    size: "xl",
    className:
      "rounded-full bg-conic from-transparent via-violet-500 to-fuchsia-600 mask-[radial-gradient(closest-side,transparent_70%,black_72%)] text-transparent",
  },
};

/** Without a label it is decoration, hidden from assistive technology, as inside a loading Button. */
export const NamesNothingWithoutALabel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
};

/** The status region holds the label's words for a screen reader, with no label drawn on screen. */
export const NamesReadAHiddenLabel: Story = {
  ...WithHiddenLabel,
  tags: ["behavior", "!autodocs"],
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

/**
 * A labeled spinner's status region mounts empty and its label arrives one commit
 * later: a region that arrives already full is often read by no screen reader.
 */
export const AnnouncementsLabelArrivesAfterTheRegion: Story = {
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
export const StatesStandsInForContent: Story = {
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

/** The visible label reads “Loading…” under the spinner. It's hidden from a screen reader, so the words aren't read twice. */
export const LayoutLabelSitsUnderTheSpinner: Story = {
  ...WithVisibleLabel,
  tags: ["behavior", "!autodocs"],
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
