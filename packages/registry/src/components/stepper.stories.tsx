import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  Stepper,
  StepperItem,
  StepperList,
  type StepperStep,
} from "@/ui/components/stepper";
import { SIZES } from "@/lib/utils/scales";

const STEPS: StepperStep[] = [
  { id: "swatches", label: "Swatches", description: "Pick the colors" },
  { id: "contrast", label: "Contrast", description: "Check every pairing" },
  { id: "name", label: "Name", description: "What it will install as" },
  { id: "done", label: "Published" },
];

/* Steps a how-to page writes out in full, as MDX would render them. */
const numberedSteps = (
  <StepperList aria-label="Dye a cloth">
    <StepperItem>
      <h3 className="text-xl font-semibold tracking-tight text-heading">
        Draw the pattern
      </h3>
      <p className="text-muted">
        Paint the design onto the cloth with cassava paste and let it dry.
      </p>
    </StepperItem>
    <StepperItem>
      <h3 className="text-xl font-semibold tracking-tight text-heading">
        Dip in indigo
      </h3>
      <p className="text-muted">
        Lower the cloth into the dye, lift it into the air, and dip again until
        the blue is as deep as you want.
      </p>
      <ul className="list-disc ps-5 text-muted">
        <li>Three dips for a pale blue</li>
        <li>Ten or more for a near black</li>
      </ul>
    </StepperItem>
    <StepperItem>
      <h3 className="text-xl font-semibold tracking-tight text-heading">
        Wash out the paste
      </h3>
      <p className="text-muted">
        Scrape and rinse the paste away, and the pattern shows pale against the
        blue.
      </p>
    </StepperItem>
  </StepperList>
);

const meta = {
  title: "Components/Navigation/Stepper",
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
      options: ["horizontal", "vertical"],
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
    completeLabel: {
      control: "text",
      description: "The word screen readers hear after a finished step's label",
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

    /* A finished step is a real button: focusable, and reachable by keyboard alone. */
    const swatches = canvas.getByRole("button", { name: /Swatches/ });
    swatches.focus();
    await expect(swatches).toHaveFocus();
    /* The step you are on is not a control — there is nowhere to go — so its
		   aria-current stays on the list item. */
    await expect(
      canvas.getByRole("listitem", { current: "step" }),
    ).toHaveTextContent("Name");
    /* Navigable, so it is a landmark now. */
    await expect(
      canvas.getByRole("navigation", { name: "Progress" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Swatches/ }));
    await expect(args.onStepChange).toHaveBeenCalledWith(0);

    /* The step ahead is not a control: the flow has not validated it yet. */
    await expect(
      canvas.queryByRole("button", { name: /Published/ }),
    ).toBeNull();
  },
};

/** `allowAhead` opens the steps not yet reached, for a flow that validates nothing. */
export const StepsAheadReachable: Story = {
  args: { current: 1, onStepChange: fn(), allowAhead: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: /Published/ }),
    ).toBeVisible();
  },
};

/** With `href`, steps become real links. Point `linkAs` at your router's link. */
export const RealLinks: Story = {
  args: {
    current: 2,
    href: (step: StepperStep) => `#/publish/${step.id}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: /Contrast/ }),
    ).toHaveAttribute("href", "#/publish/contrast");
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

/**
 * `StepperList` and `StepperItem` number steps that hold any content, for a how-to
 * rather than a flow: no step is done or current, and each numbers itself.
 */
export const NumberedSteps: Story = {
  render: () => numberedSteps,
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * No state rides on color alone: a finished step says "completed" in words, since
 * no ARIA state means done, and the current step carries `aria-current="step"`,
 * which a screen reader announces in its own language.
 */
export const StatesAreAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/, completed/)).toBeInTheDocument();
    const current = canvas.getByRole("listitem", { current: "step" });
    await expect(current).toHaveTextContent("Contrast");
  },
};

/**
 * Numbered steps are a list of three with real headings inside, and no step claims
 * to be current. The circled numbers are hidden, since the list gives the count, and
 * the rule stops at the last step.
 */
export const NumberedStepsAreAPlainList: Story = {
  render: () => numberedSteps,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Dye a cloth" });
    const items = within(list)
      .getAllByRole("listitem")
      .filter((item) => item.parentElement === list);
    await expect(items).toHaveLength(3);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Dip in indigo" }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("listitem", { current: "step" }),
    ).toBeNull();

    const separatorDisplay = (item: HTMLElement | undefined) =>
      getComputedStyle(
        item?.querySelector("[data-slot='stepper-separator']") ?? document.body,
      ).display;
    const indicator = items[0]?.querySelector(
      "[data-slot='stepper-indicator']",
    );
    await expect(indicator).toHaveAttribute("aria-hidden", "true");
    await expect(
      getComputedStyle(indicator ?? document.body, "::before").content,
    ).toMatch(/counter\(stepper-item\)|"1"/);
    await expect(separatorDisplay(items[0])).not.toBe("none");
    await expect(separatorDisplay(items[2])).toBe("none");
  },
};

/**
 * In right-to-left the first step sits at the right; stacked, each rule runs down from
 * the middle of its marker, at the right beside the words.
 */
export const RightToLeft: Story = {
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
