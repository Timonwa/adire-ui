import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, INTERACTIVE_VARIANTS } from "@/ui/base/button";
import { BUTTON_GROUP_ORIENTATIONS, ButtonGroup } from "@/ui/base/button-group";

const meta = {
  title: "Base/Forms/ButtonGroup",
  component: ButtonGroup,
  args: { label: "Pattern view" },
  argTypes: {
    label: {
      control: "text",
      description: "Names the group for screen readers; it isn't shown",
    },
    spaced: {
      control: "boolean",
      description:
        "Sets the buttons apart in place of joining them, for `ghost` and `link` buttons or a group that may wrap",
    },
    orientation: {
      control: "inline-radio",
      options: [...BUTTON_GROUP_ORIENTATIONS],
      description: "Whether the buttons sit in a row or a column",
    },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Grid</Button>
      <Button variant="outline">List</Button>
      <Button variant="outline">Map</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Related buttons, joined into one shape in a row. */
export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Grid</Button>
      <Button>List</Button>
      <Button>Map</Button>
    </ButtonGroup>
  ),
};

/** The buttons in each `variant`. Give every button in a group the same one. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <ButtonGroup {...args} label={`Pattern view, ${variant}`}>
            <Button variant={variant}>Grid</Button>
            <Button variant={variant}>List</Button>
            <Button variant={variant}>Map</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
};

/**
 * `spaced` sets the buttons apart. Use it for `ghost` and `link` buttons, which have no
 * edge to share, and for a group that may wrap onto a second line.
 */
export const Spaced: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {[false, true].map((spaced) => (
        <div key={String(spaced)} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">
            {spaced ? "spaced" : "not spaced"}
          </p>
          <ButtonGroup
            {...args}
            spaced={spaced}
            label={`Pattern view, ${spaced ? "spaced" : "not spaced"}`}
          >
            <Button variant="outline">Grid</Button>
            <Button variant="outline">List</Button>
            <Button variant="outline">Map</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
};

/** The buttons in a column. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** `className` styles the group, here as one gradient bar that holds the buttons. The buttons keep their own look. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-2xl border border-violet-500 bg-linear-to-r from-violet-500/30 to-fuchsia-500/30 p-2",
  },
};
