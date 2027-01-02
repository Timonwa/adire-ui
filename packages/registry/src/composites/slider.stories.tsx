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
import { SLIDER_ORIENTATIONS, Slider } from "@/ui/composites/slider";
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
      description:
        "Called with the value once the reader lets go of the thumb or a key",
    },
    orientation: {
      control: "inline-radio",
      options: [...SLIDER_ORIENTATIONS],
      description: "Which way the track runs",
    },
    origin: {
      control: "number",
      description: "The value the fill starts from, `min` unless you set it",
    },
    marks: {
      control: false,
      description: "Points marked along the track, each with an optional label",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the label from view but keeps it as the name",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The track's height, the thumb's size, and the text",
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
    name: { control: "text", description: "The name the value submits under" },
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

/** Each size sets the track, the thumb, and the text together. */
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

/** `formatValue` writes the value your way, such as a currency, a unit, or a percentage. A screen reader hears the same text. */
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

/** A vertical slider tells a screen reader so. */
export const NamesSayItIsVertical: Story = {
  ...Vertical,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole("slider");
    await expect(slider).toHaveAttribute("aria-orientation", "vertical");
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
