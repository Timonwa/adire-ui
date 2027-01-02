import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { OVERLAY_OPACITIES, Overlay } from "@/ui/base/overlay";
import { Card } from "@/ui/composites/card";

const meta = {
  title: "Base/Overlay/Overlay",
  component: Overlay,
  args: {
    open: true,
  },
  argTypes: {
    contained: {
      control: "boolean",
      description:
        "Covers its nearest positioned parent in place of the whole viewport, such as one card while it saves",
    },
    open: {
      control: "boolean",
      description:
        "Shows the scrim; when it turns false, the scrim fades out, then renders nothing",
    },
    blur: {
      control: "boolean",
      description: "Blurs the page behind the scrim",
    },
    opacity: {
      control: "select",
      options: [...OVERLAY_OPACITIES],
      description:
        "How strongly the scrim dims the page; medium shows the theme's --overlay color as it is",
    },
  },
  parameters: { layout: "fullscreen" },
  /* Content behind the scrim, so the blur and the dimming show. */
  render: (args) => (
    <div style={{ padding: "2rem", minHeight: "14rem" }}>
      <h3>Page content</h3>
      <p>This text sits behind the overlay.</p>
      <Overlay {...args} />
    </div>
  ),
} satisfies Meta<typeof Overlay>;

export default meta;
type Story = StoryObj<typeof meta>;

function DismissDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: "2rem", minHeight: "14rem" }}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show overlay
      </Button>
      <Overlay open={open} onClick={() => setOpen(false)} data-testid="scrim" />
    </div>
  );
}

/** A layer that dims and blurs the page behind it. */
export const Default: Story = {};

/** Each strength. */
export const Opacities: Story = {
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
      {OVERLAY_OPACITIES.map((opacity) => (
        <div
          key={opacity}
          style={{ position: "relative", height: "10rem", overflow: "hidden" }}
        >
          <div style={{ padding: "1rem" }}>
            <strong>{opacity}</strong>
            <p>Content behind the scrim.</p>
          </div>
          {/* Contained for the demo — real overlays are viewport-fixed. */}
          <Overlay {...args} opacity={opacity} className="absolute" />
        </div>
      ))}
    </div>
  ),
};

/** `blur={false}` dims the page and leaves it sharp. */
export const WithoutBlur: Story = {
  args: { blur: false },
};

/** A scrim over one card while it saves, in place of the whole page. */
export const Contained: Story = {
  args: { contained: true },
  render: (args) => (
    <Card className="relative w-64">
      <p>Saving the indigo pattern…</p>
      <Overlay {...args} data-testid="scrim" />
    </Card>
  ),
};

/** With `open` false, Overlay renders nothing at all. */
export const Hidden: Story = {
  args: { open: false },
};

/** `className` styles the layer, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className: "bg-linear-to-br from-violet-900/80 to-fuchsia-800/80",
    opacity: "light",
  },
};

/** A click on the scrim closes it, through the app's own onClick and state. */
export const ActionsClickClosesIt: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <DismissDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scrim = canvas.getByTestId("scrim");
    await userEvent.click(scrim);
    /* Fades out first, then unmounts once the fade ends. */
    await expect(scrim).toHaveAttribute("data-state", "closed");
    await waitFor(() =>
      expect(canvas.queryByTestId("scrim")).not.toBeInTheDocument(),
    );
  },
};
