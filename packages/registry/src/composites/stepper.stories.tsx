import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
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
      options: [...BRAND_TONES],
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

/** Each size sets the markers, the text and the line between them together. */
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

/** Labels alone, for steps that need no explaining. */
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
 * No state rides on color alone: a finished step says "completed" in words, since
 * no ARIA state means done, and the current step carries `aria-current="step"`,
 * which a screen reader announces in its own language.
 */
export const NamesEachStepsState: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/, completed/)).toBeInTheDocument();
    const current = canvas.getByRole("listitem", { current: "step" });
    await expect(current).toHaveTextContent("Cloth");
  },
};

/** The steps are a named list. With nothing to press, it isn't a navigation landmark. */
export const NamesAPlainList: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Progress" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

/** A finished step is a link to its own address. */
export const NamesRealLinksWithTheirAddress: Story = {
  ...RealLinks,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: /Cloth/ })).toHaveAttribute(
      "href",
      "#/order/cloth",
    );
  },
};

/** Every step is announced as completed, and none as the current one. */
export const NamesEveryStepAsCompleted: Story = {
  ...AllComplete,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(/, completed/)).toHaveLength(STEPS.length);
    await expect(
      canvas.queryByRole("listitem", { current: "step" }),
    ).toBeNull();
  },
};

/** The app keeps the step, here with its own Back and Continue buttons. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [current, setCurrent] = useState(0);
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <Stepper {...args} current={current} />
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Button
            variant="outline"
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

/** Pressing a finished step tells the app which one. The step you're on and the ones ahead aren't buttons, and every marker sits on one line. */
export const ActionsGoBackToAFinishedStep: Story = {
  ...FinishedStepsAsButtons,
  tags: ["behavior", "!autodocs"],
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
