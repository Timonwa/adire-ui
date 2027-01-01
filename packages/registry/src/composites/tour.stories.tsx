import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Tour, type TourProps, type TourStep } from "@/ui/composites/tour";

const STEPS: TourStep[] = [
  {
    target: "#tour-new",
    title: "Start a pattern",
    content: "Every cloth starts here, from a blank sheet or a photo.",
  },
  {
    target: "#tour-dye",
    title: "Choose the dye",
    content: "Indigo is the default; camwood and kola are here too.",
    side: "end",
  },
  {
    target: "#tour-share",
    title: "Share with the dyers",
    content: "Send the pattern to the workshop when it's ready.",
  },
];

/* A small page with the elements the steps point at, and a button that starts the tour. */
function Demo(args: TourProps) {
  const [open, setOpen] = useState(args.open);
  return (
    <div style={{ display: "grid", gap: "1.5rem", justifyItems: "start" }}>
      <Button onClick={() => setOpen(true)}>Take the tour</Button>
      <div style={{ display: "flex", gap: "1rem" }}>
        <Button id="tour-new" variant="outline" tone="neutral">
          New pattern
        </Button>
        <Button id="tour-dye" variant="outline" tone="neutral">
          Dye
        </Button>
        <Button id="tour-share" variant="outline" tone="neutral">
          Share
        </Button>
      </div>
      <Tour
        {...args}
        open={open}
        onOpenChange={(next) => {
          args.onOpenChange(next);
          setOpen(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Composites/Overlay/Tour",
  component: Tour,
  args: {
    steps: STEPS,
    open: false,
    onOpenChange: fn(),
    onStepChange: fn(),
    onFinish: fn(),
  },
  argTypes: {
    steps: { control: false, description: "The steps, in order" },
    open: { control: false, description: "Whether the tour is showing" },
    onOpenChange: {
      control: false,
      description: "Called with false when the tour closes",
    },
    step: { control: false, description: "The step shown, to control it" },
    defaultStep: { control: "number", description: "The step shown at first" },
    onStepChange: { control: false, description: "Called with the new step" },
    onFinish: {
      control: false,
      description: "Called when the reader presses Done",
    },
    labels: {
      control: false,
      description: "The words the tour shows and reads",
    },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description: "The level of each step's title",
    },
    className: { control: false, description: "Classes for the panel" },
  },
  parameters: { layout: "padded" },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof Tour>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Points at parts of a page one after the other, and says what each is for. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "1.5rem", justifyItems: "start" }}>
        <Button onClick={() => setOpen(true)}>Take the tour</Button>
        <div style={{ display: "flex", gap: "1rem" }}>
          <Button id="tour-new">New pattern</Button>
          <Button id="tour-dye">Dye</Button>
          <Button id="tour-share">Share</Button>
        </div>
        <Tour {...args} open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

/** The tour open on its first step. */
export const OpenAtFirst: Story = {
  args: { open: true },
};

/** `defaultStep` starts it further on, counted from 0, such as where the reader left off. */
export const StartsOnALaterStep: Story = {
  args: { open: true, defaultStep: 1 },
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. */
export const CustomClasses: Story = {
  args: {
    open: true,
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950 [--accent:var(--color-violet-700)] [--accent-strong:var(--color-violet-800)] dark:[--accent:var(--color-violet-400)] dark:[--accent-strong:var(--color-violet-300)]",
  },
};

/** Each step is a dialog named by its title, with focus on it; Next and Back move, Done finishes. */
export const ActionsMoveThroughTheStepsAndFinish: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Take the tour" }),
    );
    const first = await canvas.findByRole("dialog", {
      name: "Start a pattern",
    });
    await waitFor(() => expect(first).toHaveFocus());
    await expect(first).toHaveAccessibleDescription(/Every cloth starts here/);
    await expect(within(first).getByText("Step 1 of 3")).toBeInTheDocument();
    await expect(
      within(first).queryByRole("button", { name: "Back" }),
    ).toBeNull();
    await userEvent.click(within(first).getByRole("button", { name: "Next" }));
    await expect(args.onStepChange).toHaveBeenLastCalledWith(1);
    const second = await canvas.findByRole("dialog", {
      name: "Choose the dye",
    });
    await userEvent.click(within(second).getByRole("button", { name: "Back" }));
    await canvas.findByRole("dialog", { name: "Start a pattern" });
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    const last = await canvas.findByRole("dialog", {
      name: "Share with the dyers",
    });
    await userEvent.click(within(last).getByRole("button", { name: "Done" }));
    await expect(args.onFinish).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(
      canvas.getByRole("button", { name: "Take the tour" }),
    ).toHaveFocus();
  },
};

/** Escape and the close button end the tour without finishing it. */
export const KeyboardEscapeEndsTheTour: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("dialog", { name: "Start a pattern" });
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(args.onFinish).not.toHaveBeenCalled();
  },
};

/** Each panel sits beside its own element. */
export const LayoutSitsBesideEachTarget: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = await canvas.findByRole("dialog", {
      name: "Start a pattern",
    });
    const target = canvas.getByRole("button", { name: "New pattern" });
    await waitFor(() =>
      expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        target.getBoundingClientRect().bottom,
      ),
    );
    await userEvent.click(within(panel).getByRole("button", { name: "Next" }));
    const second = await canvas.findByRole("dialog", {
      name: "Choose the dye",
    });
    const dye = canvas.getByRole("button", { name: "Dye" });
    /* `side="end"`: after the element in the reading direction. */
    const rtl = document.documentElement.dir === "rtl";
    await waitFor(() =>
      rtl
        ? expect(second.getBoundingClientRect().right).toBeLessThanOrEqual(
            dye.getBoundingClientRect().left + 1,
          )
        : expect(second.getBoundingClientRect().left).toBeGreaterThanOrEqual(
            dye.getBoundingClientRect().right - 1,
          ),
    );
  },
};

/** In right to left the panel's text starts at the right and Next sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { open: true, defaultStep: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = await canvas.findByRole("dialog", { name: "Choose the dye" });
    const back = within(panel).getByRole("button", { name: "Back" });
    const next = within(panel).getByRole("button", { name: "Next" });
    await expect(back.getBoundingClientRect().left).toBeGreaterThan(
      next.getBoundingClientRect().left,
    );
  },
};
