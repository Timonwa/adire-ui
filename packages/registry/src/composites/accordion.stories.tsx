import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, type queries, userEvent, within } from "storybook/test";
import {
  Accordion,
  AccordionItem,
  type AccordionEntry,
  type AccordionProps,
} from "@/ui/composites/accordion";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

const ITEMS: AccordionEntry[] = [
  {
    id: "install",
    title: "How does installing work?",
    content:
      "The CLI copies each component into your own source tree. Nothing is added to your dependencies, so there is no package to keep in step.",
  },
  {
    id: "editing",
    title: "Can I edit the files?",
    content:
      "They are yours from the moment they land. Rename props, delete variants, change the markup — nothing upstream will overwrite them.",
  },
  {
    id: "themes",
    title: "How do I change the look?",
    content:
      "One theme file owns the palette, roundness, density, type and depth. Edit its seeds and every component follows.",
  },
];

const meta = {
  title: "Composites/Disclosure/Accordion",
  component: Accordion,
  args: {
    items: ITEMS,
    variant: "soft",
    tone: "primary",
    size: "md",
    radius: "lg",
    headingLevel: 3,
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "The panels, in the order they show, each with an `id`, a `title` and its `content`",
    },
    variant: {
      control: "select",
      options: [...PASSIVE_VARIANTS],
      description:
        "How each panel is painted: `solid` fills it, `soft` tints it and `outline` draws its border",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family of each panel and its title",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding and text size of each title and its content",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners of each panel, from `none` to `full`",
    },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description:
        "The level of each title's heading. Match it to your page outline",
    },
    exclusive: {
      control: "boolean",
      description: "Lets only one panel open at a time",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/* The composition stories render AccordionItem directly, which takes details
   attributes rather than the wrapper's div ones — so pass the shared axes only. */
const axes = ({
  variant,
  tone,
  size,
  radius,
  headingLevel,
}: AccordionProps) => ({
  variant,
  tone,
  size,
  radius,
  headingLevel,
});

/* Bound to the default queries, so the helpers below see typed results. */
type Canvas = ReturnType<typeof within<typeof queries>>;

/* The title's text node belongs to the heading, so match that and walk up to the
   summary — the element a user actually clicks. */
const summaryOf = (canvas: Canvas, title: string) => {
  const summary = canvas.getByText(title).closest("summary");
  if (!summary) throw new Error(`No summary found for "${title}"`);
  return summary;
};

const panelOf = (canvas: Canvas, title: string) =>
  summaryOf(canvas, title).closest("details");

/**
 * Every panel closed, so the page opens at its shortest and the reader chooses what to
 * expand.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = panelOf(canvas, "Can I edit the files?");
    await expect(panel).not.toHaveAttribute("open");
    await userEvent.click(summaryOf(canvas, "Can I edit the files?"));
    await expect(panel).toHaveAttribute("open");
    await userEvent.click(summaryOf(canvas, "Can I edit the files?"));
    await expect(panel).not.toHaveAttribute("open");
  },
};

/** Each summary carries a real heading, so the panels appear in a screen reader's heading list. */
export const HeadingSemantics: Story = {
  args: { headingLevel: 4 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", {
        level: 4,
        name: "How do I change the look?",
      }),
    ).toBeVisible();
  },
};

/** One panel at a time: the browser closes the open one when another opens, with no JavaScript. */
export const Exclusive: Story = {
  args: { exclusive: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = panelOf(canvas, "How does installing work?");
    const second = panelOf(canvas, "Can I edit the files?");
    await userEvent.click(summaryOf(canvas, "How does installing work?"));
    await expect(first).toHaveAttribute("open");
    await userEvent.click(summaryOf(canvas, "Can I edit the files?"));
    await expect(second).toHaveAttribute("open");
    await expect(first).not.toHaveAttribute("open");
  },
};

/** One panel open on arrival, for the answer most readers came for. */
export const DefaultOpen: Story = {
  args: {
    items: ITEMS.map((item, index) => ({ ...item, defaultOpen: index === 0 })),
  },
};

/** The full variant × tone matrix, every panel open so the surfaces are comparable. */
export const VariantsAndTones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.5rem" }}>
          {TONES.map((tone) => (
            <AccordionItem
              {...axes(args)}
              key={tone}
              variant={variant}
              tone={tone}
              defaultOpen
              title={`${variant} · ${tone}`}
            >
              Panel content in the {tone} tone.
            </AccordionItem>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** Trigger padding and text together; the panel follows the trigger. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <AccordionItem
          {...axes(args)}
          key={size}
          size={size}
          title={`Size ${size}`}
        >
          Content at the {size} step.
        </AccordionItem>
      ))}
    </div>
  ),
};

/** Rounding of the whole item, trigger and panel as one box. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <AccordionItem
          {...axes(args)}
          key={radius}
          radius={radius}
          title={`Radius ${radius}`}
        >
          Content with {radius} corners.
        </AccordionItem>
      ))}
    </div>
  ),
};

/** Compose by hand when a panel needs its own markup rather than a content string. */
export const ManualComposition: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <AccordionItem {...axes(args)} title="Payment methods" defaultOpen>
        <ul style={{ margin: 0, paddingInlineStart: "1.25rem" }}>
          <li>Card</li>
          <li>Bank transfer</li>
          <li>Apple Pay</li>
        </ul>
      </AccordionItem>
      <AccordionItem {...axes(args)} title="Invoices" tone="neutral">
        Every component ships with its own story.
      </AccordionItem>
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Reachable by keyboard with no tabindex of our own: `<summary>` is already in
 * the tab order, and Enter/Space activation is the element's native behavior.
 * That last part can't be asserted here: synthetic key events are untrusted, and
 * browsers only run native activation for trusted ones. Default covers the
 * equivalent toggle via click.
 */
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const summary = summaryOf(canvas, "How does installing work?");
    summary.focus();
    await expect(summary).toHaveFocus();
    await expect(summary).not.toHaveAttribute("tabindex");
  },
};

/**
 * Two exclusive accordions on one page each get their own group name, so opening a
 * panel in one leaves the other's open panel alone.
 */
export const ExclusiveAccordionsStayApart: Story = {
  args: { exclusive: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <Accordion {...args} />
      <Accordion
        {...args}
        items={[
          { id: "dye", title: "Which dye do you use?", content: "Indigo." },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(summaryOf(canvas, "Which dye do you use?"));
    await userEvent.click(summaryOf(canvas, "How does installing work?"));
    await expect(panelOf(canvas, "How does installing work?")).toHaveAttribute(
      "open",
    );
    await expect(panelOf(canvas, "Which dye do you use?")).toHaveAttribute(
      "open",
    );
  },
};

/** In right-to-left the title starts at the right and the chevron sits at the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const summary = summaryOf(canvas, "How does installing work?");
    const title = canvas
      .getByRole("heading", { name: "How does installing work?" })
      .getBoundingClientRect();
    const chevron = summary
      .querySelector('[data-slot="accordion-icon"]')!
      .getBoundingClientRect();
    await expect(chevron.right).toBeLessThanOrEqual(title.left);
    await expect(title.right).toBeCloseTo(
      summary.getBoundingClientRect().right -
        parseFloat(getComputedStyle(summary).paddingInlineStart),
      0,
    );
  },
};
