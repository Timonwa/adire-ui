import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  AvatarGroup,
  type AvatarGroupPerson,
} from "@/ui/composites/avatar-group";
import { Card, CardDescription, CardTitle } from "@/ui/composites/card";
import { AVATAR_TONES } from "@/ui/base/avatar";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

/* Generated, so the story needs no network. */
const portrait = (from: string, to: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="128" height="128" fill="url(#b)"/><circle cx="64" cy="48" r="22" fill="#f7f3f8"/><path d="M22 128c0-25 19-42 42-42s42 17 42 42z" fill="#f7f3f8"/></svg>`,
  );

const PEOPLE: AvatarGroupPerson[] = [
  { name: "Ada Lovelace", src: portrait("#c9b3d1", "#7c5b83") },
  { name: "Grace Hopper", src: portrait("#b3c6d1", "#2f5f7c") },
  { name: "Katherine Johnson" },
  { name: "Annie Easley", src: portrait("#d1c2b3", "#7c5f2f") },
  { name: "Mary Jackson" },
  { name: "Dorothy Vaughan" },
];

const meta = {
  title: "Composites/Display/AvatarGroup",
  component: AvatarGroup,
  args: {
    people: PEOPLE,
    label: "Attendees",
    maxVisible: 4,
    size: "md",
    radius: "full",
    tone: "auto",
  },
  argTypes: {
    people: {
      control: "object",
      description:
        "The people to show, in order, each with a `name` and an optional `src` and `alt`",
    },
    label: {
      control: "text",
      description: 'The list\'s accessible name, such as "Attendees"',
    },
    maxVisible: {
      control: "number",
      description:
        "How many faces to show. Anyone past it is counted in a circle after the last face",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Each face's diameter, the count's size and the overlap together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The corners of each face and the count, from `none` to `full`",
    },
    tone: {
      control: "select",
      options: [...AVATAR_TONES],
      description: "The color behind initials. `auto` picks one from each name",
    },
    total: {
      control: "number",
      description:
        "How many people there are in all, when `people` holds only some of them",
    },
    showRemainingNames: {
      control: "boolean",
      description:
        "Adds the hidden people's names to the count, on hover and for screen readers",
    },
    allowedTones: {
      control: false,
      description: 'The tones `tone="auto"` picks from for each face',
    },
    remainingLabel: {
      control: false,
      description:
        'Returns the words a screen reader hears for the count, in place of the visible "+3"',
    },
    ringClassName: {
      control: "text",
      description:
        "The ring color around each face. Match it to the surface the group sits on",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four faces and a count for the rest. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Attendees" });
    /* Four faces plus the count, each its own list item. */
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
  },
};

/** Translate or reword the count without replacing the component. */
export const CustomRemainingLabel: Story = {
  args: { maxVisible: 3, remainingLabel: (count) => `and ${count} others` },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("and 3 others")).toBeInTheDocument();
  },
};

/** Fewer people than maxVisible, so there is no count to show. */
export const FewerThanMaxVisible: Story = {
  args: { people: PEOPLE.slice(0, 3) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Attendees" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  },
};

/** One person still renders as a group, so a list that grows does not change component. */
export const SinglePerson: Story = {
  args: { people: PEOPLE.slice(0, 1) },
};

/**
 * On a card the ring has to match that surface, not the page. Otherwise the cut-out is
 * a visible halo in the wrong color.
 */
export const OnACard: Story = {
  args: { ringClassName: "ring-card-bg" },
  render: (args) => (
    <Card size="lg">
      <CardTitle headingLevel={3}>Saturday workshop</CardTitle>
      <CardDescription>Six places taken, two left.</CardDescription>
      <AvatarGroup {...args} />
    </Card>
  ),
};

/** Every avatar and the overflow chip scale as one, and the overlap scales with them. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <AvatarGroup {...args} size={size} label={`Attendees at ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** Rounding of every avatar in the stack; full is the shape a stack usually takes. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">radius={radius}</p>
          <AvatarGroup
            {...args}
            radius={radius}
            label={`Attendees with ${radius} corners`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Initials-only members take a tone. With auto, each name keeps its own color. */
export const Tones: Story = {
  args: { people: PEOPLE.filter((person) => !person.src) },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(
        [
          "auto",
          "primary",
          "secondary",
          "neutral",
          "success",
          "warning",
          "danger",
          "info",
        ] as const
      ).map((tone) => (
        <div key={tone} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">tone={tone}</p>
          <AvatarGroup {...args} tone={tone} label={`Attendees in ${tone}`} />
        </div>
      ))}
    </div>
  ),
};

/** `total` counts everyone, when `people` is only the first page from your server. */
export const TotalFromTheServer: Story = {
  args: { total: 48 },
};

/** The hidden names on the count, as a tooltip on hover and in the words screen readers hear. */
export const RemainingNames: Story = {
  args: { showRemainingNames: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Every visible name is announced: the overlap is decoration, not a cost. */
export const NamesAreAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByAltText("Ada Lovelace")).toBeVisible();
    /* Katherine has no image, so her initials carry the name instead. */
    await expect(canvas.getByLabelText("Katherine Johnson")).toBeVisible();
  },
};

/**
 * The circle showing "+2" is announced as "2 more": a plus sign read aloud is
 * punctuation, and the number of people left out is information.
 */
export const RemainingCountIsLabeled: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("2 more")).toBeInTheDocument();
  },
};

/** `total` counts everyone past the faces, not just the people passed in. */
export const TotalSetsTheCount: Story = {
  args: { total: 48 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("+44")).toBeInTheDocument();
    await expect(canvas.getByText("44 more")).toBeInTheDocument();
    await expect(canvas.queryByText("+2")).toBeNull();
  },
};

/** With `showRemainingNames`, the count names the hidden people; without it, it doesn't. */
export const CountNamesTheHidden: Story = {
  args: { showRemainingNames: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("2 more: Mary Jackson, Dorothy Vaughan"),
    ).toBeInTheDocument();
    const count = canvasElement.querySelector(
      '[data-slot="avatar-group-count"]',
    );
    await expect(count).toHaveAttribute(
      "title",
      "Mary Jackson, Dorothy Vaughan",
    );
  },
};

/** A negative `maxVisible` shows no faces and counts everyone, rather than hiding only the last. */
export const NegativeMaxShowsNone: Story = {
  args: { maxVisible: -1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("6 more")).toBeInTheDocument();
    await expect(canvas.queryByAltText("Ada Lovelace")).toBeNull();
  },
};

/**
 * In right to left the first face is rightmost and each next one overlaps it from the
 * left, since the overlap is a logical margin.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first, second] = within(canvasElement)
      .getAllByRole("listitem")
      .map((item) => item.getBoundingClientRect());
    await expect(second!.left).toBeLessThan(first!.left);
    /* Overlapping: the second reaches past the first's left edge. */
    await expect(second!.right).toBeGreaterThan(first!.left);
  },
};
