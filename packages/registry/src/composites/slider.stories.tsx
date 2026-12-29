import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import {
  SLIDER_ORIENTATIONS,
  Slider,
  type SliderProps,
} from "@/ui/composites/slider";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/Slider",
  component: Slider,
  args: {
    label: "Dye depth",
    min: 0,
    max: 12,
    step: 1,
    defaultValue: 4,
    onValueChange: fn(),
    onValueCommit: fn(),
    size: "md",
    tone: "primary",
    disabled: false,
    hideValue: false,
  },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    label: {
      control: "text",
      description: "Names the slider, shown above it and read as its name",
    },
    min: { control: "number", description: "The lowest value" },
    max: { control: "number", description: "The highest value" },
    step: {
      control: "number",
      description:
        "How far one arrow key moves the value, and the steps it snaps to",
    },
    value: {
      control: "number",
      description: "The value, when you keep it in state",
    },
    defaultValue: {
      control: "number",
      description: "The starting value, when Slider keeps the value itself",
    },
    onValueChange: {
      control: false,
      description: "Called with the new value as the thumb moves",
    },
    onValueCommit: {
      control: false,
      description: "Called with the value once the reader lets go",
    },
    orientation: {
      control: "inline-radio",
      options: [...SLIDER_ORIENTATIONS],
      description: "Which way the track runs",
    },
    origin: {
      control: "number",
      description: "The value the fill starts from",
    },
    marks: {
      control: false,
      description: "Labeled points along the track",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the label from view but keeps it as the name",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The track height, thumb size and label text",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of the filled part of the track",
    },
    disabled: {
      control: "boolean",
      description: "Dims the slider and stops it from moving",
    },
    name: { control: "text", description: "Submits the value under this name" },
    formatValue: {
      control: false,
      description: "Formats the value shown beside the label and read aloud",
    },
    hideValue: {
      control: "boolean",
      description:
        "Hides the value beside the label; a screen reader still hears it",
    },
    end: {
      control: false,
      description: "Content after the value, such as a lock or help button",
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: "24rem", maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One value on a track that fills up to the thumb. */
export const Default: Story = {};

function ControlledSlider(props: Partial<SliderProps>) {
  const [opacity, setOpacity] = useState(0.6);
  return (
    <Slider
      label="Wax opacity"
      min={0}
      max={1}
      step={0.05}
      {...props}
      value={opacity}
      onValueChange={setOpacity}
      formatValue={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

/** Controlled by the app, with the value read as a percentage. */
export const Controlled: Story = {
  render: () => <ControlledSlider />,
};

/** Every tone, each filling up to its thumb. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {TONES.map((tone) => (
        <Slider {...args} key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

/** Every size on the ladder, from the track and thumb to the label. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <Slider {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** The value beside the label left out, for a row that shows it elsewhere. */
export const WithoutTheValue: Story = {
  args: { hideValue: true },
};

/** Something beside the value, here a button that keeps the depth from changing. */
export const WithSomethingBesideTheValue: Story = {
  args: {
    end: (
      <button type="button" aria-pressed="false">
        Lock
      </button>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lock = canvas.getByRole("button", { name: "Lock" });
    const value = canvasElement
      .querySelector('[data-slot="slider-value"]')!
      .getBoundingClientRect();
    /* After the value in reading order, on the same line above the track. */
    const box = lock.getBoundingClientRect();
    if (lock.matches(":dir(rtl)")) {
      await expect(box.right).toBeLessThanOrEqual(value.left);
    } else {
      await expect(box.left).toBeGreaterThanOrEqual(value.right);
    }
    await expect(box.bottom).toBeLessThanOrEqual(
      canvas.getByRole("slider").getBoundingClientRect().top + 1,
    );
  },
};

/** Labeled points under the track, such as the number of dips. */
export const WithMarks: Story = {
  args: {
    marks: [
      { value: 0, label: "Pale" },
      { value: 6, label: "Mid" },
      { value: 12, label: "Deep" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Deep")).toBeVisible();
    /* Shown, not read: the slider's value already says where it is. */
    await expect(
      canvasElement.querySelector('[data-slot="slider-marks"]'),
    ).toHaveAttribute("aria-hidden", "true");
  },
};

/** A track that runs up, filling from the bottom, such as a level. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    const box = slider.getBoundingClientRect();
    await expect(box.height).toBeGreaterThan(box.width);
    await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  },
};

/** The fill runs from `origin` toward the thumb, here from the middle of a track that goes below zero. */
export const FillFromTheMiddle: Story = {
  args: {
    label: "Shade",
    min: -6,
    max: 6,
    origin: 0,
    defaultValue: -3,
  },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    /* Below the origin, the fill runs from the thumb up to the middle. */
    await expect(slider.style.getPropertyValue("--fill-start")).toBe("25%");
    await expect(slider.style.getPropertyValue("--fill")).toBe("50%");
  },
};

/** The label hidden from view, still the slider's name. */
export const HiddenLabel: Story = {
  args: { hideLabel: true },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("slider", { name: "Dye depth" }),
    ).toBeInTheDocument();
  },
};

/** Disabled: dimmed, and neither the keys nor a press move it. */
export const Disabled: Story = {
  args: { disabled: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The fill follows the value, from empty at the start to full at the end. The keys come
 * from the browser's own range; `tests/screen-reader/slider.test.tsx` presses them for real.
 */
export const FillFollowsTheValue: Story = {
  play: async ({ args, canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider", {
      name: "Dye depth",
    });
    await expect(slider.style.getPropertyValue("--fill")).toBe(
      `${(4 / 12) * 100}%`,
    );
    fireEvent.change(slider, { target: { value: "12" } });
    await expect((slider as HTMLInputElement).value).toBe("12");
    await expect(slider.style.getPropertyValue("--fill")).toBe("100%");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(12);
    fireEvent.change(slider, { target: { value: "0" } });
    await expect(slider.style.getPropertyValue("--fill")).toBe("0%");
  },
};

/** The value a screen reader hears is the formatted one, the same as the one shown. */
export const ReadsTheFormattedValue: Story = {
  render: () => <ControlledSlider />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider", { name: "Wax opacity" });
    await expect(slider).toHaveAttribute("aria-valuetext", "60%");
    await expect(canvas.getByText("60%")).toBeVisible();
    fireEvent.change(slider, { target: { value: "0.55" } });
    await expect(slider).toHaveAttribute("aria-valuetext", "55%");
    await expect(canvas.getByText("55%")).toBeVisible();
  },
};

/** Given a `name`, the value is submitted with the form. */
export const SubmitsWithAForm: Story = {
  render: (args) => (
    <form aria-label="Dye bath">
      <Slider {...args} name="depth" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("depth")).toBe("4");
  },
};

/**
 * Forced colors would drop the drawn fill, so the range paints itself in system colors:
 * the fill in Highlight, the rest of the track with an edge.
 */
export const FillShowsInForcedColors: Story = {
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    const style = getComputedStyle(slider);
    if (!window.matchMedia("(forced-colors: active)").matches) {
      await expect(style.getPropertyValue("--slider-fill")).toBe(
        style.getPropertyValue("--color-accent"),
      );
      return;
    }
    await expect(style.forcedColorAdjust).toBe("none");
    await expect(style.getPropertyValue("--slider-fill").trim()).toBe(
      "Highlight",
    );
  },
};

/** Even at the smallest size the input is 24px tall, so a press just off the track still moves it. */
export const HitAreaIsAtLeast24Pixels: Story = {
  args: { size: "xs" },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    const rect = slider.getBoundingClientRect();
    await expect(rect.height).toBeGreaterThanOrEqual(24);
    const middle = rect.left + rect.width / 2;
    for (const dy of [1, rect.height - 1]) {
      await expect(document.elementFromPoint(middle, rect.top + dy)).toBe(
        slider,
      );
    }
  },
};

/** `onValueCommit` fires when the reader lets go, not on every move, so the app can save once. */
export const CommitsWhenLetGo: Story = {
  play: async ({ args, canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    /* A simulated key doesn't move a native range, so the move is a change event. */
    fireEvent.change(slider, { target: { value: "7" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith(7);
    await expect(args.onValueCommit).not.toHaveBeenCalled();
    fireEvent.keyUp(slider, { key: "ArrowRight" });
    await expect(args.onValueCommit).toHaveBeenLastCalledWith(7);
    fireEvent.change(slider, { target: { value: "9" } });
    fireEvent.pointerUp(slider);
    await expect(args.onValueCommit).toHaveBeenLastCalledWith(9);
    await expect(args.onValueCommit).toHaveBeenCalledTimes(2);
  },
};

/** `locale` sets how the default formatter writes the value, here German, with a dot between thousands. */
export const ValueFollowsTheLocale: Story = {
  args: {
    label: "Yards dyed",
    min: 0,
    max: 5000,
    defaultValue: 1200,
    locale: "de-DE",
  },
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    await expect(slider).toHaveAttribute("aria-valuetext", "1.200");
  },
};

/**
 * In right to left the slider runs from the right: the label sits at the right with the
 * value at the left, and the fill starts at the right.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider");
    await expect(getComputedStyle(slider).direction).toBe("rtl");
    /* The fill is a gradient Chrome and Safari draw, so its direction has to flip too. */
    await expect(
      getComputedStyle(slider).getPropertyValue("--slider-direction").trim(),
    ).toBe("to left");
    const label = canvas.getByText("Dye depth").getBoundingClientRect();
    const value = canvasElement
      .querySelector('[data-slot="slider-value"]')!
      .getBoundingClientRect();
    await expect(label.left).toBeGreaterThan(value.right);
  },
};
