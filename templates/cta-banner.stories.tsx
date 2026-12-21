import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CtaBanner } from "@/ui/components/cta-banner";
import { Button } from "@/ui/base/button";
import { ELEVATION_STEPS } from "@/ui/components/card";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

const ACTIONS = (
  <>
    <Button size="sm">Start a project</Button>
    <Button size="sm" variant="ghost" tone="neutral">
      See pricing
    </Button>
  </>
);

/* Actions over a solid fill switch to neutral to stay legible. */
const SOLID_ACTIONS = (
  <Button size="sm" variant="solid" tone="neutral">
    Start a project
  </Button>
);

const meta = {
  title: "Components/Display/CtaBanner",
  component: CtaBanner,
  args: {
    title: "Ready to dye your own cloth?",
    description:
      "Book a workshop and leave with two pieces you made from scratch.",
    actions: ACTIONS,
    headingLevel: 2,
    align: "start",
    gradient: false,
    variant: "soft",
    tone: "primary",
    size: "md",
    radius: "lg",
    elevation: "none",
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    actions: { control: false },
    media: { control: false },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description: "Match the page outline",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center"],
      description: "Actions beside the text, or stacked and centered",
    },
    gradient: {
      control: "boolean",
      description: "Slow ambient glow behind it",
    },
    variant: { control: "select", options: [...PASSIVE_VARIANTS] },
    tone: {
      control: "select",
      options: [...TONES],
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Padding and text scale",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
    },
    elevation: { control: "select", options: [...ELEVATION_STEPS] },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CtaBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A section that asks for one thing, with a real heading so it appears in the page
 * outline.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A section with a real heading, so it appears in the page outline. */
    await expect(
      canvas.getByRole("heading", {
        level: 2,
        name: "Ready to dye your own cloth?",
      }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
  },
};

/** The heading level follows the page, not the component. */
export const HeadingLevel: Story = {
  args: { headingLevel: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
  },
};

/**
 * Stacked and centered, for a banner that stands alone between sections rather than
 * inside a column.
 */
export const Centered: Story = {
  args: { align: "center" },
};

/** The ambient glow is decoration — it sits behind the content, never over it. */
export const WithGradient: Story = {
  args: { gradient: true, tone: "primary", variant: "soft", size: "xl" },
};

/**
 * A solid fill takes over the section, so the actions inside it switch to neutral to
 * stay legible.
 */
export const Solid: Story = {
  args: {
    variant: "solid",
    tone: "primary",
    actions: (
      <Button size="sm" variant="solid" tone="neutral">
        Start a project
      </Button>
    ),
  },
};

/** Heading and action alone, when the ask needs no explaining. */
export const WithoutDescription: Story = {
  args: { description: undefined },
};

/**
 * An illustration beside the words. It is decoration, so it is hidden from assistive
 * tech.
 */
export const WithMedia: Story = {
  args: {
    size: "lg",
    media: (
      <svg
        viewBox="0 0 96 96"
        aria-hidden="true"
        className="size-20"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        <circle cx="48" cy="48" r="30" opacity="0.5" />
        <circle cx="48" cy="48" r="16" />
        <path d="M48 6v12M48 78v12M6 48h12M78 48h12" opacity="0.5" />
      </svg>
    ),
  },
};

/** Which color family the section speaks in. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TONES.map((tone) => (
        <CtaBanner {...args} key={tone} tone={tone} title={`${tone} banner`} />
      ))}
    </div>
  ),
};

/** How the section is painted behind the words. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <CtaBanner
          {...args}
          key={variant}
          variant={variant}
          /* A solid fill takes the actions neutral, as the Solid story shows. */
          actions={variant === "solid" ? SOLID_ACTIONS : args.actions}
          title={`${variant} banner`}
        />
      ))}
    </div>
  ),
};

/**
 * Padding and type scale together — this is the knob for how much of the page the
 * banner claims.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <CtaBanner {...args} key={size} size={size} title={`Size ${size}`} />
      ))}
    </div>
  ),
};

/** Rounding; none makes it full-bleed against the sections above and below. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <CtaBanner
          {...args}
          key={radius}
          radius={radius}
          title={`Radius ${radius}`}
          description={undefined}
        />
      ))}
    </div>
  ),
};

/** Lifts the banner off the page, for one sitting in content rather than full-bleed. */
export const Elevations: Story = {
  args: { variant: "outline" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {ELEVATION_STEPS.map((elevation) => (
        <CtaBanner
          {...args}
          key={elevation}
          elevation={elevation}
          title={`Elevation ${elevation}`}
          description={undefined}
        />
      ))}
    </div>
  ),
};
