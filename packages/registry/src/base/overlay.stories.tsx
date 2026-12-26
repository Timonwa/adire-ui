import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Overlay } from "@/ui/base/overlay";

const meta = {
  title: "Base/Overlay/Overlay",
  component: Overlay,
  args: {
    visible: true,
    blur: true,
    opacity: "medium",
  },
  argTypes: {
    visible: {
      control: "boolean",
      description: "Shows the scrim; when false, Overlay renders nothing",
    },
    blur: {
      control: "boolean",
      description: "Blurs the page behind the scrim",
    },
    opacity: {
      control: "select",
      options: ["light", "medium", "dark"],
      description:
        "How strongly the scrim dims the page; medium shows the theme's --overlay color as it is",
    },
  },
  parameters: { layout: "fullscreen" },
  /* Content behind the scrim, so blur and dim are visible. */
  render: (args) => (
    <div style={{ padding: "2rem", minHeight: "14rem" }}>
      <h3>Page content</h3>
      <p>This text sits behind the overlay to show the dim and blur.</p>
      <Overlay {...args} />
    </div>
  ),
} satisfies Meta<typeof Overlay>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A scrim over the page: dims, blurs, and carries no semantics of its own. */
export const Default: Story = {};

/** All three scrim strengths. */
export const Opacities: Story = {
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}>
      {(["light", "medium", "dark"] as const).map((opacity) => (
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

/** With `visible` false, Overlay renders nothing at all. */
export const Hidden: Story = {
  args: { visible: false },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('[role="presentation"]'),
    ).toBeNull();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The scrim is presentational: it dims the page without becoming a thing a screen
 * reader has to walk past. Whatever it covers is made unreachable by the dialog or
 * drawer above it, not by the overlay.
 */
export const NotAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const scrim = canvasElement.querySelector('[role="presentation"]');
    await expect(scrim).not.toBeNull();
    /* Nothing nameable and no focus stop — presentation carries no semantics. */
    await expect(scrim).not.toHaveAttribute("aria-label");
    await expect(scrim).not.toHaveAttribute("tabindex");
  },
};

function DismissDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: "2rem", minHeight: "14rem" }}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border rounded px-3 py-1"
      >
        Show overlay
      </button>
      <Overlay
        visible={open}
        onClick={() => setOpen(false)}
        data-testid="scrim"
      />
    </div>
  );
}

/** A click on the scrim closes it, through the app's own onClick and state. */
export const ClickToDismiss: Story = {
  render: () => <DismissDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByTestId("scrim"));
    await expect(canvas.queryByTestId("scrim")).not.toBeInTheDocument();
  },
};

/** In right-to-left the page behind the scrim starts at the right; the scrim has no side. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    /* The text's own extent, not the block's, which spans the row either way. */
    const textBox = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    };
    const heading = textBox(canvas.getByRole("heading"));
    const page = canvasElement.getBoundingClientRect();
    await expect(page.right - heading.right).toBeLessThan(
      heading.left - page.left,
    );
    await expect(
      Math.abs(
        textBox(canvas.getByText(/This text sits behind/)).right -
          heading.right,
      ),
    ).toBeLessThan(1);
    const scrim = canvasElement.querySelector('[role="presentation"]');
    await expect(scrim?.getBoundingClientRect().width).toBe(window.innerWidth);
  },
};
