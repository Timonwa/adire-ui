import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  SLIDER_ORIENTATIONS,
  Slider,
  type SliderProps,
} from "@/ui/composites/slider";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/Slider",
  component: Slider,
  args: {
    label: "Dye depth",
    onValueChange: fn(),
    onValueCommit: fn(),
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
      options: [...BRAND_TONES],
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

const NAIRA = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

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

/** One value on a track that fills up to it. */
export const Default: Story = {};

/** Each tone the filled part can take. */
export const Tones: Story = {
  args: { defaultValue: 60 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {BRAND_TONES.map((tone) => (
        <Slider {...args} key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

/** Each size sets the track, the handle and the label together. */
export const Sizes: Story = {
  args: { defaultValue: 60 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <Slider {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** `max` sets the highest value and `defaultValue` the first one. */
export const WithARange: Story = {
  args: { max: 12, defaultValue: 4 },
};

/** `hideValue` leaves out the number beside the label. */
export const WithoutTheValue: Story = {
  args: { hideValue: true },
};

/** `formatValue` writes the value your way, such as a currency, a unit or a percentage. A screen reader hears the same text. */
export const FormattedValue: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Slider
        {...args}
        label="Currency"
        max={50_000}
        step={500}
        defaultValue={12_500}
        formatValue={(naira) => NAIRA.format(naira)}
      />
      <Slider
        {...args}
        label="Unit"
        max={50}
        defaultValue={20}
        formatValue={(km) => `${km} km`}
      />
      <Slider
        {...args}
        label="Percent"
        max={1}
        step={0.05}
        defaultValue={0.6}
        formatValue={(share) => `${Math.round(share * 100)}%`}
      />
    </div>
  ),
};

/** `hideLabel` hides the label on screen. A screen reader still reads it. */
export const HiddenLabel: Story = {
  args: { hideLabel: true },
};

/** `end` puts something of your own beside the number, here a button. */
export const WithAButtonBesideTheValue: Story = {
  args: {
    end: (
      <Button variant="outline" tone="neutral" size="xs" pressed={false}>
        Lock
      </Button>
    ),
  },
};

/** Labeled points under the track, such as how many dips a shade takes. */
export const WithMarks: Story = {
  args: {
    max: 12,
    defaultValue: 6,
    marks: [
      { value: 0, label: "Pale" },
      { value: 6, label: "Mid" },
      { value: 12, label: "Deep" },
    ],
  },
};

/** `origin` is where the fill starts, here the middle of a track that goes below zero. */
export const FillFromTheMiddle: Story = {
  args: {
    label: "Shade",
    min: -6,
    max: 6,
    origin: 0,
    defaultValue: -3,
  },
};

/** A track that runs upward and fills from the bottom. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** Disabled: dimmed, and neither the keys nor a press move it. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the track inside it, here for a thick one in your brand's color. */
export const CustomClasses: Story = {
  args: {
    defaultValue: 60,
    className:
      "max-w-md [&_input]:[--slider-track:1rem] [&_input]:[--slider-fill:var(--color-violet-500)] [&_input]:[--slider-thumb-border:2px_solid_var(--color-violet-600)]",
  },
};

/** The value a screen reader hears is the formatted one, the same as the one shown. */
export const NamesReadTheFormattedValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/** `locale` sets how the default formatter writes the value, here German, with a dot between thousands. */
export const NamesFollowTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The slider keeps its name when the label is hidden. */
export const NamesItByAHiddenLabel: Story = {
  ...HiddenLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("slider", { name: "Dye depth" }),
    ).toBeInTheDocument();
  },
};

/** The marks show on screen and a screen reader skips them. */
export const NamesLeaveOutTheMarks: Story = {
  ...WithMarks,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Deep")).toBeVisible();
    /* Shown, not read: the slider's value already says where it is. */
    await expect(
      canvasElement.querySelector('[data-slot="slider-marks"]'),
    ).toHaveAttribute("aria-hidden", "true");
  },
};

/** The app keeps the value, with `value` and `onValueChange`. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ControlledSlider />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider", { name: "Wax opacity" });
    await expect(slider).toHaveValue("0.6");
    fireEvent.change(slider, { target: { value: "0.8" } });
    await expect(slider).toHaveValue("0.8");
    await expect(canvas.getByText("80%")).toBeVisible();
    await expect(canvas.queryByText("60%")).toBeNull();
  },
};

/** `onValueCommit` fires when the reader lets go, not on every move, so the app can save once. */
export const ActionsReportWhenLetGo: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * The fill follows the value, from empty at the start to full at the end. The keys come
 * from the browser's own range; `tests/screen-reader/slider.test.tsx` presses them for real.
 */
export const StatesFillFollowsTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithARange.args },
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

/**
 * Forced colors would drop the drawn fill, so the range paints itself in system colors:
 * the fill in Highlight, the rest of the track with an edge.
 */
export const StatesFillShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Given a `name`, the value is submitted with the form. */
export const FormsSendTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithARange.args },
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

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Slider {...args} name="choice" defaultValue={40} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const slider = canvas.getByRole("slider");
    fireEvent.change(slider, { target: { value: "80" } });
    await expect(sent()).toEqual(["80"]);
    await expect(slider).toHaveAttribute("aria-valuetext", "80");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["40"]));
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuetext", "40"));
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(40),
    );
  },
};

/** Even at the smallest size the input is 24px tall, so a press just off the track still moves it. */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The button sits after the number, above the track. */
export const LayoutButtonSitsAfterTheValue: Story = {
  ...WithAButtonBesideTheValue,
  tags: ["behavior", "!autodocs"],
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

/** Below the middle, the fill runs from the thumb up to it. */
export const LayoutFillStartsFromTheMiddle: Story = {
  ...FillFromTheMiddle,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    /* Below the origin, the fill runs from the thumb up to the middle. */
    await expect(slider.style.getPropertyValue("--fill-start")).toBe("25%");
    await expect(slider.style.getPropertyValue("--fill")).toBe("50%");
  },
};

/** The track is taller than it is wide and is announced as vertical. */
export const LayoutVerticalIsTallerThanWide: Story = {
  ...Vertical,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    const box = slider.getBoundingClientRect();
    await expect(box.height).toBeGreaterThan(box.width);
    await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  },
};

/**
 * In right to left the slider runs from the right: the label sits at the right with the
 * value at the left, and the fill starts at the right.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
