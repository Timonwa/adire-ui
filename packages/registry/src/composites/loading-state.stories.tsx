import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Card } from "@/ui/composites/card";
import { LoadingState } from "@/ui/composites/loading-state";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/ui/composites/state-shared";

const meta = {
  title: "Composites/Feedback/LoadingState",
  component: LoadingState,
  argTypes: {
    label: {
      control: "text",
      description: "The text shown under the spinner and announced",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the label on screen and still announces it",
    },
    overlay: {
      control: "boolean",
      description:
        "Keeps the children on screen and covers them while loading, for content being saved or refreshed",
    },
    loading: {
      control: "boolean",
      description:
        "Whether the content is still loading; with children, the panel stands in for them, or covers them with overlay, while it's true",
    },
    minDuration: {
      control: "number",
      description:
        "Once shown, the least time in milliseconds the panel stays before it makes way for the children",
    },
    delay: {
      control: "number",
      description:
        "Milliseconds before anything renders; 0 shows the panel at once",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, gaps, text and spinner size together",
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
    actions: {
      control: false,
      description:
        "Buttons under the label, such as a cancel button for a long wait",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof LoadingState>;

export default meta;
type Story = StoryObj<typeof meta>;

function DelayDropsToZero() {
  const [delay, setDelay] = useState(60_000);
  return (
    <div className="flex flex-col items-start gap-4">
      <Button variant="outline" onClick={() => setDelay(0)}>
        Show it now
      </Button>
      <LoadingState delay={delay} />
    </div>
  );
}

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

/** A spinner and words of its own, before you add yours. */
export const Default: Story = {};

/** Each look: no box, a border, or a dashed border that reads as a space waiting to be filled. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {STATE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <LoadingState {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the spinner and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <LoadingState {...args} size={size} variant="outline" />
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
        gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
      }}
    >
      {RADIUS_STEPS.map((radius) => (
        <LoadingState
          {...args}
          key={radius}
          radius={radius}
          variant="outline"
          label={radius}
        />
      ))}
    </div>
  ),
};

/** Say what's loading. */
export const WithYourOwnWords: Story = {
  args: { label: "Loading palettes…" },
};

/** The words hidden on screen and still read aloud. */
export const HiddenLabel: Story = {
  args: { hideLabel: true },
};

/** A longer wait before anything shows, so a quick fetch never flashes a spinner. */
export const LongerDelay: Story = {
  args: { delay: 600 },
};

/** `delay={0}` shows it at once, for a wait that's sure to be long, such as a report. */
export const WithoutADelay: Story = {
  args: { delay: 0 },
};

/** With `loading` and `children`, it stands in for the content until that arrives. */
export const InPlaceOfContent: Story = {
  render: function Render(args) {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Button
          variant="outline"
          className="justify-self-start"
          onClick={() => setLoading(!loading)}
        >
          {loading ? "Finish loading" : "Load again"}
        </Button>
        <LoadingState {...args} delay={0} loading={loading} minDuration={400}>
          <p>Twelve dyers have stalls open tonight.</p>
        </LoadingState>
      </div>
    );
  },
};

/**
 * With `overlay`, the content stays in place, dimmed and out of reach, while it's saved
 * or refreshed.
 */
export const OverContent: Story = {
  args: { overlay: true, delay: 0, size: "sm", label: "Saving the pattern…" },
  render: (args) => (
    <LoadingState {...args}>
      <Card variant="outline">
        <Input label="Pattern name" defaultValue="Night market" />
        <Input label="Dyer" defaultValue="Adeola Lawal" />
        <Button>Save pattern</Button>
      </Card>
    </LoadingState>
  ),
};

/** `className` styles the panel, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "mx-auto max-w-md rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 py-12 [--accent:var(--color-violet-600)] dark:[--accent:var(--color-violet-400)]",
  },
};

/**
 * Saving covers the form without taking it off the page: what was typed stays, focus goes
 * back to the button that started it, and the next save covers it again.
 */
export const FocusReturnsAfterTheOverlay: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [saving, setSaving] = useState(false);
    return (
      <LoadingState
        {...args}
        overlay
        delay={0}
        loading={saving}
        label="Saving…"
        actions={<Button onClick={() => setSaving(false)}>Cancel</Button>}
      >
        <Input label="Pattern name" />
        <Button onClick={() => setSaving(true)}>Save pattern</Button>
      </LoadingState>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Pattern name");
    const save = canvas.getByRole("button", { name: "Save pattern" });
    const area = canvasElement.querySelector('[data-slot="loading-state"]');
    await expect(canvas.queryByRole("status")).toBeNull();
    await userEvent.type(input, "Moonlit");
    for (let round = 0; round < 2; round++) {
      await userEvent.click(save);
      /* Focus waits on the area, not on the page, and Tab reaches Cancel. */
      await expect(area).toHaveFocus();
      const cancel = canvas.getByRole("button", { name: "Cancel" });
      cancel.focus();
      await userEvent.keyboard("{Enter}");
      await expect(canvas.queryByRole("status")).toBeNull();
      await expect(save).toHaveFocus();
    }
    await expect(canvas.getByLabelText("Pattern name")).toBe(input);
    await expect(input).toHaveValue("Moonlit");
  },
};

/**
 * The panel's status region mounts empty when the delay ends and the label arrives one
 * commit later, so screen readers announce it; the spinner is not part of it.
 */
export const AnnouncementsReadTheWordsAfterTheDelay: Story = {
  tags: ["behavior", "!autodocs"],
  args: { delay: 300, label: "Loading palettes…" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    const status = await canvas.findByRole("status", {}, { timeout: 2000 });
    await waitFor(() => expect(status).toHaveTextContent("Loading palettes…"));
    await expect(changedInside(status)).toBe(true);
    await expect(
      status.querySelector('[data-slot="spinner"]'),
    ).not.toBeInTheDocument();
  },
};

/** The wait is announced as a status, with words of its own. */
export const AnnouncementsSayItIsLoading: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A live region, so the wait is announced and not just drawn. It arrives after
		   the default delay, so this waits rather than reading the first paint. */
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("Loading…"),
    );
  },
};

/** Words hidden on screen are still announced. */
export const AnnouncementsReadHiddenWords: Story = {
  ...HiddenLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("Loading…"),
    );
    /* sr-only, so it reaches a screen reader without taking space on screen. */
    await expect(canvas.getByText("Loading…")).toHaveClass("sr-only");
  },
};

/** Each wait gets its own delay: a second load doesn't show the panel at once either. */
export const StatesEveryWaitGetsItsDelay: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [loading, setLoading] = useState(false);
    return (
      <div>
        <button type="button" onClick={() => setLoading(!loading)}>
          {loading ? "Finish" : "Load"}
        </button>
        <LoadingState {...args} delay={400} minDuration={100} loading={loading}>
          <p>Three patterns found</p>
        </LoadingState>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (let round = 0; round < 2; round++) {
      await expect(canvas.getByText("Three patterns found")).toBeVisible();
      await userEvent.click(canvas.getByRole("button", { name: "Load" }));
      await expect(canvas.queryByRole("status")).toBeNull();
      await canvas.findByRole("status", {}, { timeout: 2000 });
      await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
      await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
    }
  },
};

/** A delay that drops to 0 while waiting shows the panel at once, not never. */
export const StatesDelayDroppedToZeroShowsAtOnce: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <DelayDropsToZero />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Show it now" }));
    await expect(canvas.getByRole("status")).toBeVisible();
  },
};

/**
 * A panel that just appeared stays for `minDuration` before the content replaces it, so a
 * wait that ends a moment later doesn't flash it; without `minDuration` the content shows at once.
 */
export const StatesStaysForTheMinimum: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <button type="button" onClick={() => setLoading(false)}>
          Finish loading
        </button>
        <LoadingState {...args} delay={0} loading={loading} minDuration={500}>
          <p>Held content</p>
        </LoadingState>
        <LoadingState
          {...args}
          label="Loading the other list"
          delay={0}
          loading={loading}
        >
          <p>Unheld content</p>
        </LoadingState>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish loading" }),
    );
    /* Without a minimum, the content is there at once; with one, the panel holds. */
    await expect(canvas.getByText("Unheld content")).toBeVisible();
    await expect(canvas.queryByText("Held content")).toBeNull();
    await expect(
      await canvas.findByText("Held content", {}, { timeout: 2000 }),
    ).toBeVisible();
  },
};

/** Nothing shows at first. The spinner arrives once the delay is over. */
export const StatesNothingShowsBeforeTheDelay: Story = {
  ...LongerDelay,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).toBeNull();
    await waitFor(() => expect(canvas.getByRole("status")).toBeVisible(), {
      timeout: 2000,
    });
  },
};

/** With no delay, the spinner is there from the start. */
export const StatesNoDelayShowsAtOnce: Story = {
  ...WithoutADelay,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toBeVisible();
  },
};

/** The content stays visible but can't be reached, and the overlay covers all of it. */
export const StatesOverlayKeepsTheContentOutOfReach: Story = {
  ...OverContent,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        "Saving the pattern…",
      ),
    );
    const input = canvas.getByLabelText("Pattern name");
    await expect(input).toBeVisible();
    await expect(input.closest("[inert]")).not.toBeNull();
    /* The scrim covers the content's whole box. */
    const area = canvasElement.querySelector('[data-slot="loading-state"]')!;
    const scrim = canvasElement.querySelector('[data-slot="overlay"]')!;
    await expect(scrim.getBoundingClientRect().height).toBeCloseTo(
      area.getBoundingClientRect().height,
      0,
    );
  },
};

/** In right-to-left the panel's actions run from the right: the first sits right of the second. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: {
    delay: 0,
    label: "Dyeing the sample cloth…",
    actions: (
      <>
        <Button variant="outline" tone="neutral">
          Cancel
        </Button>
        <Button variant="ghost" tone="neutral">
          Keep working
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const first = canvas.getByRole("button", { name: "Cancel" });
    const second = canvas.getByRole("button", { name: "Keep working" });
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().right,
    );
  },
};
