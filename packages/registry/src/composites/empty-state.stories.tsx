import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { EmptyState } from "@/ui/composites/empty-state";
import { LIVE_LEVELS, RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/ui/composites/state-shared";

const meta = {
  title: "Composites/Feedback/EmptyState",
  component: EmptyState,
  argTypes: {
    title: { control: "text", description: "The panel's lead line" },
    description: {
      control: "text",
      description: "The sentence under the title; null shows the title alone",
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
      description: "Buttons or links under the description",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof EmptyState>;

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

function SearchesOnPress() {
  const [isSearched, setIsSearched] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button onClick={() => setIsSearched(true)}>Search patterns</Button>
      {isSearched && (
        <EmptyState
          live="polite"
          title="No patterns match"
          description="Try a shorter search."
          actions={<Button variant="outline">Clear search</Button>}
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
          <EmptyState {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the icon, the text and the padding together. Match the space the panel fills. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <EmptyState {...args} size={size} variant="outline" />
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
        <EmptyState
          {...args}
          key={radius}
          radius={radius}
          variant="outline"
          title={radius}
          description={undefined}
        />
      ))}
    </div>
  ),
};

/** Say what's missing, with an icon to match. */
export const WithYourOwnWordsAndIcon: Story = {
  args: {
    title: "No matches",
    description: "Try a shorter search, or clear the filters.",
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
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
    ),
  },
};

/** The one action that fills the space, and a lesser one beside it. */
export const WithActions: Story = {
  args: {
    actions: (
      <>
        <Button>Add a cloth</Button>
        <Button variant="ghost" tone="neutral">
          See the prices
        </Button>
      </>
    ),
  },
};

/** `icon={false}` drops the icon, for a space too small for one. */
export const WithoutIcon: Story = {
  args: { icon: false },
};

/**
 * `headingLevel` makes the title a real heading. Set it when the panel is the whole page
 * or section, and leave it out under a heading that's already there.
 */
export const TitleAsHeading: Story = {
  args: { headingLevel: 3 },
};

/**
 * `live` reads the panel aloud when it takes the place of something, such as a search
 * that found nothing.
 */
export const AnnouncedPolitely: Story = {
  args: { live: "polite" },
};

/** `className` styles the panel, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "mx-auto max-w-md rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 py-12",
  },
};

/** The default words show as plain text, so no heading joins the page's outline. */
export const NamesTheTitleAsPlainText: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing to show yet")).toBeVisible();
    /* Plain text by default: no heading is added to the page outline. */
    await expect(canvas.queryByRole("heading")).toBeNull();
  },
};

/** `headingLevel` makes the title a heading of that level for a screen reader. */
export const NamesTheTitleAsAHeading: Story = {
  ...TitleAsHeading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Nothing to show yet" }),
    ).toBeVisible();
  },
};

/**
 * An announcing panel mounts its status empty and its words arrive one commit later, so
 * screen readers announce them; its actions stay out of the region.
 */
export const AnnouncementsWordsArriveAfterTheRegion: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SearchesOnPress />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Search patterns" }),
    );
    const status = await canvas.findByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("No patterns match"));
    await expect(changedInside(status)).toBe(true);
    await expect(within(status).queryByRole("button")).toBeNull();
  },
};

/** `live="polite"` puts the words in a status region, so they're read when the screen reader is next free. */
export const AnnouncementsPoliteIsAStatus: Story = {
  ...AnnouncedPolitely,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Nothing to show yet",
    );
  },
};

/** The buttons passed as `actions` show in the panel. */
export const LayoutShowsItsActions: Story = {
  ...WithActions,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Add a cloth" }),
    ).toBeVisible();
  },
};

/** In right-to-left the panel's actions run from the right: the first sits right of the second. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: {
    actions: (
      <>
        <Button>Add a pattern</Button>
        <Button variant="ghost" tone="neutral">
          See the prices
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const first = canvas.getByRole("button", { name: "Add a pattern" });
    const second = canvas.getByRole("button", { name: "See the prices" });
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().right,
    );
  },
};
