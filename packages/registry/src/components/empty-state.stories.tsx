import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { EmptyState } from "@/ui/components/empty-state";
import { LIVE_LEVELS, RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/ui/components/state-shared";

const meta = {
  title: "Components/Feedback/EmptyState",
  component: EmptyState,
  args: {
    /* The component's own defaults, spelled out so the controls show them. */
    title: "Nothing to show yet",
    description: "Anything added will appear here.",
    size: "md",
    variant: "plain",
    live: "off",
  },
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

/** What the component ships: an icon and wording, with nothing of your own. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing to show yet")).toBeVisible();
    /* Plain text by default: no heading is added to the page outline. */
    await expect(canvas.queryByRole("heading")).toBeNull();
  },
};

/**
 * Name what is missing and match the icon to it, since the shipped wording and inbox
 * can't know your domain. Any Lucide path works; the badge sets its tone and size.
 */
export const CustomMessageAndIcon: Story = {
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

/** Give the reader the one action that fills the emptiness. */
export const WithAction: Story = {
  args: {
    actions: (
      <>
        <Button>Add item</Button>
        <Button variant="ghost" tone="neutral">
          Import
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Add item" }),
    ).toBeVisible();
  },
};

/**
 * `headingLevel` puts the title in the page outline, the list of headings a
 * screen-reader user jumps between. Set it when the panel *is* the page or the
 * section, with nothing else heading it: an empty inbox route, a whole dashboard
 * tile. Leave it off inside a section that already has a heading, or every empty
 * list in a dashboard adds another "Nothing to show yet" to that outline.
 */
export const TitleInThePageOutline: Story = {
  args: { headingLevel: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Nothing to show yet" }),
    ).toBeVisible();
  },
};

/** Without the badge, for an empty region small enough that an icon would crowd it. */
export const WithoutBadge: Story = {
  args: { icon: false },
};

/**
 * A bordered box, so the empty region still reads as the shape of the thing that will
 * fill it.
 */
export const Outlined: Story = {
  args: { variant: "outline" },
};

/** A dashed box reads as a placeholder waiting to be filled. */
export const DashedBox: Story = {
  args: { variant: "dashed" },
};

/**
 * Set `live` when the panel replaces content after a fetch, so the reader hears
 * that the search returned nothing.
 */
export const AnnouncedWhenItReplacesContent: Story = {
  args: { live: "polite" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Nothing to show yet",
    );
  },
};

/** Icon, text and padding together. Match the region the panel is standing in for. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <EmptyState {...args} size={size} variant="outline" />
        </div>
      ))}
    </div>
  ),
};

/** Rounding of the box, so a panel matches the card or table it stands in for. */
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
          title={`radius=${radius}`}
          description={undefined}
        />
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
      <Button onClick={() => setIsSearched(true)}>Search swatches</Button>
      {isSearched && (
        <EmptyState
          live="polite"
          title="No swatches match"
          description="Try a shorter search."
          actions={<Button variant="outline">Clear search</Button>}
        />
      )}
    </div>
  );
}

/**
 * An announcing panel mounts its status empty and its words arrive one commit later, so
 * screen readers announce them; its actions stay out of the region.
 */
export const WordsArriveAfterTheRegion: Story = {
  render: () => <SearchesOnPress />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changedInside = watchChanges(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Search swatches" }),
    );
    const status = await canvas.findByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("No swatches match"));
    await expect(changedInside(status)).toBe(true);
    await expect(within(status).queryByRole("button")).toBeNull();
  },
};

/** In right-to-left the panel's actions run from the right: the first sits right of the second. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: {
    actions: (
      <>
        <Button>Add swatch</Button>
        <Button variant="ghost" tone="neutral">
          Import
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const first = canvas.getByRole("button", { name: "Add swatch" });
    const second = canvas.getByRole("button", { name: "Import" });
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().right,
    );
  },
};
