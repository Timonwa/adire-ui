import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  STEPPER_ORIENTATIONS,
  Stepper,
  type StepperStep,
} from "@/ui/composites/stepper";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

const STEPS: StepperStep[] = [
  { id: "pattern", label: "Pattern", description: "Pick the pattern" },
  { id: "cloth", label: "Cloth", description: "Choose the length" },
  { id: "delivery", label: "Delivery", description: "Where it goes" },
  { id: "placed", label: "Placed" },
];

const meta = {
  title: "Composites/Navigation/Stepper",
  component: Stepper,
  args: {
    steps: STEPS,
    current: 1,
  },
  argTypes: {
    steps: {
      control: false,
      description: "The steps, in order, each with an `id` and a `label`",
    },
    current: {
      control: "number",
      description:
        "The index of the step in progress, counting from zero. Pass the number of steps when every one is done",
    },
    orientation: {
      control: "inline-radio",
      options: [...STEPPER_ORIENTATIONS],
      description:
        "A row while the stepper has 28rem or more, or a column at every width",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The markers, text, and spacing together",
    },
    allowAhead: {
      control: "boolean",
      description:
        "Makes the current step and the ones after it links or buttons too, with `href` or `onStepChange`",
    },
    label: {
      control: "text",
      description:
        "The name screen readers use for the list, or for the navigation landmark when steps are links or buttons",
    },
    labels: {
      control: "object",
      description:
        "The words for finished, failed, and optional steps, to replace any of the English defaults",
    },
    tone: {
      control: "select",
      options: [...BRAND_TONES],
      description:
        "The color of finished steps, the current step, and the rules between them",
    },
    onStepChange: {
      control: false,
      description:
        "Called with a step's index when the reader picks it. It makes finished steps buttons",
    },
    href: {
      control: false,
      description:
        "Returns a step's address, given the step and its index. It makes finished steps links",
    },
    linkAs: {
      control: false,
      description:
        "Replaces the router link for every step link, such as `a` so the browser handles the addresses",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The steps of a flow, with the ones behind you ticked and the one you're on marked. */
export const Default: Story = {};

/** Each tone the progress can take. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {BRAND_TONES.map((tone) => (
        <div key={tone} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{tone}</p>
          <Stepper {...args} tone={tone} label={`Checkout progress, ${tone}`} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the markers, the text, and the spacing together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Stepper {...args} size={size} label={`Checkout progress, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** A color of your own on the progress, by setting the main color's variables in `className`. */
export const CustomColor: Story = {
  args: {
    current: 2,
    className:
      "[--accent:var(--color-violet-700)] [--on-accent:white] [--accent-text:var(--color-violet-700)] dark:[--accent-text:var(--color-violet-300)] dark:[--accent:var(--color-violet-600)]",
  },
};

/** Steps in a column, for a sidebar or for long descriptions. */
export const Vertical: Story = {
  args: { orientation: "vertical", current: 2 },
};

/** Labels alone, for steps whose names say enough. */
export const WithoutDescriptions: Story = {
  args: {
    steps: STEPS.map(({ id, label }) => ({ id, label })),
  },
};

/** With `href`, each finished step is a real link. */
export const RealLinks: Story = {
  args: {
    current: 2,
    href: (step: StepperStep) => `#/order/${step.id}`,
  },
};

/** With `onStepChange`, each finished step is a button that goes back to it. */
export const FinishedStepsAsButtons: Story = {
  args: { current: 2, onStepChange: fn() },
};

/** `allowAhead` lets the reader jump ahead as well, for a flow that checks nothing along the way. */
export const StepsAheadReachable: Story = {
  args: { current: 1, onStepChange: fn(), allowAhead: true },
};

/** At the start, with nothing behind to go back to. */
export const FirstStep: Story = {
  args: { current: 0 },
};

/** At the end, with every step ticked. `current` is the number of steps. */
export const AllComplete: Story = {
  args: { current: STEPS.length },
};

/** A step that needs fixing, and one that can be skipped. Both say so in words as well. */
export const WithStatuses: Story = {
  args: {
    current: 2,
    steps: [
      { id: "pattern", label: "Pattern", description: "Pick the pattern" },
      {
        id: "cloth",
        label: "Cloth",
        description: "Choose the length",
        status: "error",
      },
      {
        id: "note",
        label: "Note",
        description: "A note for the dyer",
        status: "optional",
      },
      { id: "placed", label: "Placed" },
    ],
  },
};

/** `className` on the component reaches the finished steps inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "[&_[data-slot=stepper-indicator]:has(svg)]:bg-linear-to-r [&_[data-slot=stepper-indicator]:has(svg)]:from-violet-700 [&_[data-slot=stepper-indicator]:has(svg)]:to-fuchsia-700 [&_[data-slot=stepper-indicator]:has(svg)]:text-white [--accent:var(--color-violet-600)] dark:[--accent:var(--color-violet-400)] [--accent-text:var(--color-violet-700)] dark:[--accent-text:var(--color-violet-300)]",
  },
};

/**
 * Tab stops at each finished step and nowhere else, and Enter and Space both go back to
 * the one in focus.
 */
export const KeyboardGoesBack: Story = {
  tags: ["behavior", "!autodocs"],
  args: { current: 2, onStepChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: /Pattern/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onStepChange).toHaveBeenLastCalledWith(0);

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: /Cloth/ })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onStepChange).toHaveBeenLastCalledWith(1);
    await expect(args.onStepChange).toHaveBeenCalledTimes(2);

    /* The current step and the ones ahead aren't controls, so Tab leaves the stepper. */
    await userEvent.tab();
    await expect(
      canvas.getByRole("navigation", { name: "Progress" }),
    ).not.toContainElement(document.activeElement as HTMLElement);
  },
};

/** A step that's still ahead is a button too. */
export const LayoutStepsAheadAreButtons: Story = {
  ...StepsAheadReachable,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /Placed/ })).toBeVisible();
  },
};
