import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  SEPARATOR_LABEL_PLACEMENTS,
  SEPARATOR_ORIENTATIONS,
  SEPARATOR_THICKNESSES,
  SEPARATOR_VARIANTS,
  Separator,
} from "@/ui/base/separator";
import { Card } from "@/ui/composites/card";

const meta = {
  title: "Base/Display/Separator",
  component: Separator,
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...SEPARATOR_VARIANTS],
      description: "How the line is drawn: solid, dashed, or dotted",
    },
    thickness: {
      control: "inline-radio",
      options: [...SEPARATOR_THICKNESSES],
      description: "How heavy the line is: 1px, 2px, or 4px",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...SEPARATOR_LABEL_PLACEMENTS],
      description: "Where the label sits along the line",
    },
    inset: {
      control: "boolean",
      description: "Pulls the line in from both ends",
    },
    orientation: {
      control: "select",
      options: [...SEPARATOR_ORIENTATIONS],
      description:
        "Whether the line runs across, between stacked content, or down, between items in a row",
    },
    semantic: {
      control: "boolean",
      description:
        "Announces the line as a separator, for a break that means something; without it the line is hidden from screen readers",
    },
    label: {
      control: "text",
      description:
        'Text on the line, such as "or", which also names the separator; a vertical separator ignores it',
    },
  },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "18rem" }}>
      <p>Pay in cash at the market.</p>
      <Separator {...args} />
      <p>Or pay by card before you collect.</p>
    </div>
  ),
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain rule between two blocks of content. */
export const Default: Story = {};

/** Each line style. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {SEPARATOR_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Separator {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each thickness. */
export const Thicknesses: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {SEPARATOR_THICKNESSES.map((thickness) => (
        <div key={thickness} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{thickness}</p>
          <Separator {...args} thickness={thickness} />
        </div>
      ))}
    </div>
  ),
};

/** A vertical rule, dividing items in a row such as toolbar groups. */
export const Vertical: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: "0.75rem",
        alignItems: "center",
        height: "2rem",
      }}
    >
      <span>Cut</span>
      <Separator {...args} orientation="vertical" />
      <span>Copy</span>
      <Separator {...args} orientation="vertical" />
      <span>Paste</span>
    </div>
  ),
};

/** Words in the line, such as the "OR" between two ways of signing in. Screen readers read them. */
export const WithLabel: Story = {
  args: { label: "OR" },
};

/** The label at the center, the start, and the end of the line. */
export const LabelPlacements: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", width: "20rem" }}>
      {SEPARATOR_LABEL_PLACEMENTS.map((placement) => (
        <Separator
          {...args}
          key={placement}
          label={`Dye works, ${placement}`}
          labelPlacement={placement}
        />
      ))}
    </div>
  ),
};

/** Pulled in from both ends, as between items in a padded list. */
export const Inset: Story = {
  args: { inset: true },
  render: (args) => (
    <Card className="w-80 gap-0 p-0">
      <p style={{ padding: "0.5rem 1rem" }}>Indigo</p>
      <Separator {...args} />
      <p style={{ padding: "0.5rem 1rem" }}>Kola nut brown</p>
    </Card>
  ),
};

/** A rule that marks real structure: `semantic` exposes the separator role. */
export const AnnouncedAsSeparator: Story = {
  args: { semantic: true },
};

/** `className` styles the line, here with a line that fades at both ends. */
export const CustomClasses: Story = {
  args: {
    className:
      "h-1 border-0 bg-linear-to-r from-transparent via-violet-500 to-transparent",
  },
};
