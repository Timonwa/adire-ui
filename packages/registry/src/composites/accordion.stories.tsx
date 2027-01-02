import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, type queries, userEvent, within } from "storybook/test";
import { useState } from "react";
import { List, ListItem } from "@/ui/base/list";
import {
  ACCORDION_VARIANTS,
  Accordion,
  AccordionItem,
  type AccordionEntry,
  type AccordionProps,
} from "@/ui/composites/accordion";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

const ITEMS: AccordionEntry[] = [
  {
    id: "dyeing",
    title: "How is the cloth dyed?",
    content:
      "Each length of cotton is dyed by hand in indigo, then rinsed and dried in the sun. The pattern comes from the parts the dye can't reach.",
  },
  {
    id: "order",
    title: "Can I order my own pattern?",
    content:
      "Yes. Tell the dyer the pattern and the length you need, and they'll quote a price before they start.",
  },
  {
    id: "washing",
    title: "How do I wash it?",
    content:
      "Wash it by hand in cold water, on its own for the first few washes, and dry it out of direct sun.",
  },
];

const meta = {
  title: "Composites/Disclosure/Accordion",
  component: Accordion,
  args: {
    items: ITEMS,
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "The panels, in order, each with an `id`, a `title`, and its `content`",
    },
    variant: {
      control: "select",
      options: [...ACCORDION_VARIANTS],
      description:
        "How the panels are set apart: a line between them, one border around them all, or a tint on each",
    },
    chevron: {
      control: false,
      description:
        "The icon at the end of every title, in place of the chevron. It turns upside down while a panel is open",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding and text size of each title and its content",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The corners of each `separated` panel, or of the border around an `outline` accordion",
    },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description:
        "The level of every title's heading, one under the heading that the accordion sits under",
    },
    exclusive: {
      control: "boolean",
      description:
        "Lets only one panel open at a time, so opening one closes the others",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/* The composition stories render AccordionItem directly, which takes details
   attributes rather than the wrapper's div ones — so pass the shared axes only. */
const axes = ({ variant, size, radius, headingLevel }: AccordionProps) => ({
  variant,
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
export const Default: Story = {};

/** Each look: lines between the panels, one border around them all, or each panel on its own. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {ACCORDION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Accordion {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the title, its padding and the panel together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <AccordionItem {...axes(args)} key={size} size={size} title={size}>
          Content at the {size} step.
        </AccordionItem>
      ))}
    </div>
  ),
};

/** The corners of each panel, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <AccordionItem
          {...axes(args)}
          key={radius}
          radius={radius}
          title={radius}
        >
          Content with {radius} corners.
        </AccordionItem>
      ))}
    </div>
  ),
};

/** One panel open on arrival, for the answer most readers came for. */
export const OpenAtFirst: Story = {
  args: {
    items: ITEMS.map((item, index) => ({ ...item, defaultOpen: index === 0 })),
  },
};

/** Panels put together by hand, for one that holds more than text. */
export const WithYourOwnMarkup: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <AccordionItem {...axes(args)} title="Payment methods" defaultOpen>
        <List size="sm">
          <ListItem>Card</ListItem>
          <ListItem>Bank transfer</ListItem>
          <ListItem>Cash at the market</ListItem>
        </List>
      </AccordionItem>
      <AccordionItem {...axes(args)} title="Delivery">
        Cloth ships from Abeokuta within three days.
      </AccordionItem>
    </div>
  ),
};

/** Your own icon in place of the arrow. It still turns over while the panel is open. */
export const WithYourOwnIcon: Story = {
  args: {
    chevron: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
};

/** One panel at a time: the browser closes the open one when another opens, with no JavaScript. */
export const Exclusive: Story = {
  args: { exclusive: true },
};

/** A disabled panel stays in place, dimmed, and can't be opened. */
export const WithADisabledPanel: Story = {
  args: {
    items: ITEMS.map((item, index) => ({ ...item, disabled: index === 1 })),
  },
};

/** `className` on the component reaches every panel inside it, here for a gradient title over a matching tint. An AccordionItem takes its own. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-lg **:data-[slot=accordion-item]:bg-linear-to-r **:data-[slot=accordion-item]:from-violet-500/20 **:data-[slot=accordion-item]:to-fuchsia-500/20 **:data-[slot=accordion-trigger]:bg-linear-to-r **:data-[slot=accordion-trigger]:from-violet-700 **:data-[slot=accordion-trigger]:to-fuchsia-700 **:data-[slot=accordion-trigger]:text-white **:data-[slot=accordion-trigger]:hover:text-white",
  },
};

/** `onOpenChange` reports each open and close, and `open` from outside opens the panel. */
export const ActionsReportOpening: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const onOpenChange = fn();
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <button type="button" onClick={() => setOpen(true)}>
          Open from outside
        </button>
        <output data-testid="state">{open ? "open" : "closed"}</output>
        <AccordionItem
          {...axes(args)}
          title="How do I wash it?"
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        >
          Wash it by hand in cold water.
        </AccordionItem>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = panelOf(canvas, "How do I wash it?");
    const state = canvas.getByTestId("state");
    await expect(panel).not.toHaveAttribute("open");
    await userEvent.click(
      canvas.getByRole("button", { name: "Open from outside" }),
    );
    await expect(panel).toHaveAttribute("open");
    /* Closing by the summary reports the new state back. */
    await userEvent.click(summaryOf(canvas, "How do I wash it?"));
    await expect(state).toHaveTextContent("closed");
    await expect(panel).not.toHaveAttribute("open");
  },
};

/**
 * Two exclusive accordions on one page each get their own group name, so opening a
 * panel in one leaves the other's open panel alone.
 */
export const ActionsExclusiveAccordionsStayApart: Story = {
  tags: ["behavior", "!autodocs"],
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
    await userEvent.click(summaryOf(canvas, "How is the cloth dyed?"));
    await expect(panelOf(canvas, "How is the cloth dyed?")).toHaveAttribute(
      "open",
    );
    await expect(panelOf(canvas, "Which dye do you use?")).toHaveAttribute(
      "open",
    );
  },
};

/** A disabled panel ignores a press and leaves the Tab order; its neighbors still open. */
export const StatesDisabledPanelStaysShut: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: ITEMS.map((item, index) => ({ ...item, disabled: index === 1 })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const disabled = summaryOf(canvas, "Can I order my own pattern?");
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    /* Tab skips it, from the first panel straight to the third. */
    await userEvent.tab();
    await userEvent.tab();
    await expect(summaryOf(canvas, "How do I wash it?")).toHaveFocus();
    /* A press, even one a screen reader sends, leaves it shut. */
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await expect(
      panelOf(canvas, "Can I order my own pattern?"),
    ).not.toHaveAttribute("open");
    await userEvent.click(summaryOf(canvas, "How is the cloth dyed?"));
    await expect(panelOf(canvas, "How is the cloth dyed?")).toHaveAttribute(
      "open",
    );
  },
};
