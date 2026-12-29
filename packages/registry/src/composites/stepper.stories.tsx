import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  STEPPER_ORIENTATIONS,
  STEPPER_TONES,
  Stepper,
  type StepperStep,
} from "@/ui/composites/stepper";
import { SIZES } from "@/lib/utils/scales";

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
    orientation: "horizontal",
    size: "md",
    allowAhead: false,
  },
  argTypes: {
    steps: {
      control: false,
      description: "The steps, in order, each with an `id` and a `label`",
    },
    current: {
      control: "number",
      description:
        "The index of the step in progress, counting from zero. `steps.length` marks every step done",
    },
    orientation: {
      control: "inline-radio",
      options: [...STEPPER_ORIENTATIONS],
      description:
        "A row while the stepper is wide enough, or stacked at every width",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The markers, text and spacing together",
    },
    allowAhead: {
      control: "boolean",
      description:
        "Makes the steps not yet reached links or buttons too, with `href` or `onStepChange`",
    },
    label: {
      control: "text",
      description:
        "The list's accessible name, or the navigation landmark's when steps are links or buttons",
    },
    labels: {
      control: "object",
      description:
        "The words for finished, failed and optional steps, to replace any of the English defaults",
    },
    tone: {
      control: "select",
      options: [...STEPPER_TONES],
      description:
        "The color of finished steps, the current step and the rules between them",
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
      description: "Replaces the router link for every step link",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Read-only by default: a list, not a landmark, because nothing here navigates. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Progress" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

/** At the start, with nothing behind to go back to. */
export const FirstStep: Story = {
  args: { current: 0 },
};

/** Pass `steps.length` when the flow is finished: every step ticks, and none is current. */
export const AllComplete: Story = {
  args: { current: STEPS.length },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(/, completed/)).toHaveLength(STEPS.length);
    await expect(
      canvas.queryByRole("listitem", { current: "step" }),
    ).toBeNull();
  },
};

/** The shape for a sidebar, or for steps whose descriptions run long. */
export const Vertical: Story = {
  args: { orientation: "vertical", current: 2 },
};

/**
 * With a callback, finished steps become buttons: a way back, not a way forward.
 * Each is a real button: tabbable, Enter and Space work, and the focus ring is the
 * library's. The current step carries `aria-current` on the control itself, which is
 * what a keyboard user actually lands on.
 */
export const FinishedStepsAreNavigable: Story = {
  args: { current: 2, onStepChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Every marker on one line. A button centers its own content vertically, so a
		   stretched control drops the marker of any step with fewer words than its
		   tallest sibling — visible only once the steps have uneven descriptions. */
    const markers = [...canvasElement.querySelectorAll("li")].map((li) =>
      Math.round(
        li
          .querySelector("span[aria-hidden='true'].rounded-full")
          ?.getBoundingClientRect().top ?? -1,
      ),
    );
    await expect(new Set(markers).size).toBe(1);

    /* The step you are on is not a control — there is nowhere to go — so its
		   aria-current stays on the list item. */
    await expect(
      canvas.getByRole("listitem", { current: "step" }),
    ).toHaveTextContent("Delivery");
    /* Navigable, so it is a landmark now. */
    await expect(
      canvas.getByRole("navigation", { name: "Progress" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Pattern/ }));
    await expect(args.onStepChange).toHaveBeenCalledWith(0);

    /* The step ahead is not a control: the flow has not validated it yet. */
    await expect(canvas.queryByRole("button", { name: /Placed/ })).toBeNull();
  },
};

/** `allowAhead` opens the steps not yet reached, for a flow that validates nothing. */
export const StepsAheadReachable: Story = {
  args: { current: 1, onStepChange: fn(), allowAhead: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /Placed/ })).toBeVisible();
  },
};

/** With `href`, steps become real links. Point `linkAs` at your router's link. */
export const RealLinks: Story = {
  args: {
    current: 2,
    href: (step: StepperStep) => `#/order/${step.id}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: /Cloth/ })).toHaveAttribute(
      "href",
      "#/order/cloth",
    );
  },
};

/** The component tracks nothing. It draws the step it is given. */
export const DrivenByState: Story = {
  render: function Render(args) {
    const [current, setCurrent] = useState(0);
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <Stepper {...args} current={current} />
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Button
            variant="outline"
            tone="neutral"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
          >
            Back
          </Button>
          <Button
            disabled={current === STEPS.length}
            onClick={() => setCurrent(current + 1)}
          >
            Continue
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByText(/, completed/)).toBeInTheDocument();
  },
};

/** Labels alone, for a flow whose steps need no explaining. */
export const WithoutDescriptions: Story = {
  args: {
    steps: STEPS.map(({ id, label }) => ({ id, label })),
  },
};

/** Marker, text and rail together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <Stepper {...args} size={size} label={`Progress at ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** A step that needs fixing shows a mark in the danger color and says so to screen readers; an optional one says it can be skipped. */
export const StepStatuses: Story = {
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

/** Each tone of the progress through the steps. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {STEPPER_TONES.map((tone) => (
        <Stepper {...args} key={tone} tone={tone} label={`Progress, ${tone}`} />
      ))}
    </div>
  ),
};

/**
 * No state rides on color alone: a finished step says "completed" in words, since
 * no ARIA state means done, and the current step carries `aria-current="step"`,
 * which a screen reader announces in its own language.
 */
export const StatesAreAnnounced: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/, completed/)).toBeInTheDocument();
    const current = canvas.getByRole("listitem", { current: "step" });
    await expect(current).toHaveTextContent("Cloth");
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

/**
 * In right-to-left the first step sits at the right; stacked, each rule runs down from
 * the middle of its marker, at the right beside the words.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <Stepper {...args} label="Across" />
      <Stepper {...args} label="Down" orientation="vertical" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const markers = (name: string) =>
      Array.from(
        canvas
          .getByRole("list", { name })
          .querySelectorAll('[data-slot="stepper-indicator"]'),
      ).map((marker) => marker.getBoundingClientRect());

    const across = markers("Across");
    const left = across.map((rect) => rect.left);
    await expect(left[0]).toBeGreaterThan(left[1]!);
    await expect(left[1]).toBeGreaterThan(left[3]!);

    const down = canvas.getByRole("list", { name: "Down" });
    const marker = markers("Down")[0]!;
    const rule = down
      .querySelector('[data-slot="stepper-separator"]')!
      .getBoundingClientRect();
    const label = down
      .querySelector('[data-slot="stepper-label"]')!
      .getBoundingClientRect();
    await expect(marker.left).toBeGreaterThan(label.right - 1);
    /* Within a pixel of the marker's middle: the 1px rule starts there. */
    const offset =
      rule.left + rule.width / 2 - (marker.left + marker.width / 2);
    await expect(Math.abs(offset)).toBeLessThanOrEqual(1);
  },
};
