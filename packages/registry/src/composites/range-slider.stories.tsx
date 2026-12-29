import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import {
  RangeSlider,
  type RangeSliderProps,
  type RangeSliderValue,
} from "@/ui/composites/range-slider";
import { SIZES, TONES } from "@/lib/utils/scales";

function ControlledRange(
  props: Partial<RangeSliderProps> & { initial?: RangeSliderValue },
) {
  const { initial = [20, 60], onValueChange, ...rest } = props;
  const [range, setRange] = useState<RangeSliderValue>(initial);
  return (
    <div style={{ width: "24rem", maxWidth: "100%" }}>
      <RangeSlider
        label="Swatches"
        min={0}
        max={100}
        {...rest}
        value={range}
        onValueChange={(next) => {
          setRange(next);
          onValueChange?.(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Composites/Forms/RangeSlider",
  component: RangeSlider,
  args: {
    label: "Swatches",
    min: 0,
    max: 100,
    step: 1,
    value: [20, 60],
    onValueChange: fn(),
    onValueCommit: fn(),
    size: "md",
    tone: "primary",
    hideFields: false,
  },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    label: {
      control: "text",
      description: "The legend, and the start of each thumb's name",
    },
    min: { control: "number", description: "The lowest value" },
    max: { control: "number", description: "The highest value" },
    value: {
      control: "object",
      description: "The selected range as [low, high]",
    },
    onValueChange: {
      control: false,
      description:
        "Called with the new [low, high] when a thumb moves or a bound is typed",
    },
    defaultValue: {
      control: false,
      description:
        "The starting range, when RangeSlider keeps the value itself",
    },
    onValueCommit: {
      control: false,
      description: "Called with [low, high] once the reader lets go",
    },
    minStepsBetweenThumbs: {
      control: "number",
      description: "How many steps apart the thumbs must stay",
    },
    step: {
      control: "number",
      description:
        "How far one arrow key moves a thumb; about 1% of the span by default",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The track height, thumb size, legend and fields",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The color of the span between the thumbs, and the thumbs' rings",
    },
    disabled: {
      control: "boolean",
      description: "Disables the thumbs and the typed fields",
    },
    formatValue: {
      control: false,
      description: "Formats a value in the summary and for a screen reader",
    },
    formatFieldValue: {
      control: false,
      description: "The text a typed field shows for a value",
    },
    parseFieldValue: {
      control: false,
      description: "Reads a typed field's text as a value, or null",
    },
    hideFields: {
      control: "boolean",
      description: "Hides the typed fields under the track",
    },
    labels: {
      control: "object",
      description:
        "The slider's words, to replace any of the English defaults, such as for translation",
    },
    fieldStart: {
      control: false,
      description:
        "Content at the start of each typed field, such as a currency sign",
    },
    fieldEnd: {
      control: false,
      description: "Content at the end of each typed field, such as a unit",
    },
    description: {
      control: "text",
      description: "A line under the legend, read with the group",
    },
    error: {
      control: "text",
      description:
        "An error under the legend that marks the whole group invalid",
    },
  },
  render: (args) => <ControlledRange {...args} initial={args.value} />,
} satisfies Meta<typeof RangeSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drag a thumb or type a bound; the two stay in step, and the group reads as one field. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Swatches" })).toBeVisible();
    await expect(
      canvas.getByRole("slider", { name: "Swatches minimum" }),
    ).toHaveAttribute("aria-valuetext", "20");
  },
};

/** Without the typed fields: the compact form for a filter rail. */
export const TrackOnly: Story = {
  args: { hideFields: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};

/** The whole span selected, the state a filter opens in. */
export const FullSpan: Story = {
  args: { value: [0, 100] },
};

const NAIRA = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

/**
 * Money, stored in minor units: the summary and screen readers get the formatted amount,
 * the typed fields work in the major unit, and a currency sign sits in each field.
 */
export const Money: Story = {
  args: {
    label: "Price",
    min: 0,
    max: 10_000_000,
    step: 50_000,
    value: [500_000, 2_500_000],
    formatValue: (kobo: number) => NAIRA.format(kobo / 100),
    formatFieldValue: (kobo: number) => String(kobo / 100),
    parseFieldValue: (text: string) => {
      const naira = Number(text.replace(/[^\d.]/g, ""));
      return text.trim() === "" || Number.isNaN(naira)
        ? null
        : Math.round(naira * 100);
    },
    fieldStart: <span>₦</span>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("slider", { name: "Price minimum" }),
    ).toHaveAttribute("aria-valuetext", "₦5,000.00");
    await expect(canvas.getByRole("textbox", { name: "Minimum" })).toHaveValue(
      "5000",
    );
  },
};

/**
 * A unit after the number instead of a sign before it. `formatValue` carries it into the
 * summary and each thumb's value text, so a screen reader hears "5 km", not "5".
 */
export const WithUnit: Story = {
  args: {
    label: "Distance",
    min: 0,
    max: 50,
    value: [5, 20],
    formatValue: (km: number) => `${km} km`,
    fieldEnd: <span>km</span>,
  },
};

/** Every tone the fill and thumbs can take. */
export const Tones: Story = {
  args: { hideFields: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TONES.map((tone) => (
        <ControlledRange
          {...args}
          key={tone}
          tone={tone}
          label={`Swatches (${tone})`}
          initial={args.value}
        />
      ))}
    </div>
  ),
};

/** Track height, thumb size and the fields step together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {SIZES.map((size) => (
        <ControlledRange
          {...args}
          key={size}
          size={size}
          label={`Swatches (${size})`}
          initial={args.value}
        />
      ))}
    </div>
  ),
};

/** Uncontrolled: RangeSlider keeps the range itself, starting from `defaultValue`. */
export const Uncontrolled: Story = {
  render: (args) => (
    <div style={{ width: "24rem", maxWidth: "100%" }}>
      <RangeSlider
        label={args.label}
        min={0}
        max={100}
        defaultValue={[30, 70]}
        onValueChange={args.onValueChange}
      />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    await expect(minimum).toHaveAttribute("aria-valuenow", "30");
    minimum.focus();
    await userEvent.keyboard("{PageUp}");
    await expect(minimum).toHaveAttribute("aria-valuenow", "40");
    await expect(args.onValueChange).toHaveBeenLastCalledWith([40, 70]);
  },
};

/** The thumbs stay ten steps apart, so the range never closes up. */
export const KeepsAGap: Story = {
  args: { minStepsBetweenThumbs: 10 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    minimum.focus();
    await userEvent.keyboard("{End}");
    /* End stops ten steps short of the maximum thumb at 60. */
    await expect(minimum).toHaveAttribute("aria-valuenow", "50");
    await expect(minimum).toHaveAttribute("aria-valuemax", "50");
  },
};

/** A span narrower than one still spreads its thumbs across the track. */
export const NarrowSpan: Story = {
  args: { min: 0, max: 0.5, step: 0.05, value: [0.1, 0.4], hideFields: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    const maximum = canvas.getByRole("slider", { name: "Swatches maximum" });
    await expect(minimum.style.insetInlineStart).toBe("20%");
    await expect(maximum.style.insetInlineStart).toBe("80%");
  },
};

/** Guidance and a group-level error, wired through the fieldset. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Palettes with this many swatches are shown.",
    error: "Choose a range that includes at least one palette.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Described, not live: Fieldset's errors dropped role="alert" (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByRole("group")).toHaveAccessibleDescription(
      /at least one palette/,
    );
  },
};

/** Nothing moves and nothing takes focus. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("slider", { name: "Swatches minimum" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("textbox", { name: "Minimum" }),
    ).toBeDisabled();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Arrows step, Page keys leap, Home and End reach the bounds; a thumb never crosses the other. */
export const OperatesByKeyboard: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    await expect(minimum).toHaveFocus();
    /* The arrow toward the end follows the writing direction, as the slider does. */
    const towardEnd = minimum.matches(":dir(rtl)") ? "ArrowLeft" : "ArrowRight";
    await userEvent.keyboard(`{${towardEnd}}`);
    await expect(minimum).toHaveAttribute("aria-valuenow", "21");
    await userEvent.keyboard("{PageUp}");
    await expect(minimum).toHaveAttribute("aria-valuenow", "31");
    await userEvent.keyboard("{End}");
    /* End on the minimum thumb stops at the maximum thumb, not the span's end. */
    await expect(minimum).toHaveAttribute("aria-valuenow", "60");
    await userEvent.keyboard("{Home}");
    await expect(minimum).toHaveAttribute("aria-valuenow", "0");
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

/** Typing a bound moves its thumb; an out-of-range entry is clamped, never rejected. */
export const TypedBoundMovesThumb: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const maximum = canvas.getByRole("textbox", { name: "Maximum" });
    await userEvent.clear(maximum);
    await userEvent.type(maximum, "75");
    await expect(
      canvas.getByRole("slider", { name: "Swatches maximum" }),
    ).toHaveAttribute("aria-valuenow", "75");
    /* Above the span: clamped to the maximum, and the text snaps on blur. */
    await userEvent.clear(maximum);
    await userEvent.type(maximum, "250");
    await userEvent.tab();
    await expect(
      canvas.getByRole("slider", { name: "Swatches maximum" }),
    ).toHaveAttribute("aria-valuenow", "100");
    await expect(maximum).toHaveValue("100");
  },
};

/** Given a `name`, both bounds are submitted with the form, low then high. */
export const SubmitsWithAForm: Story = {
  render: (args) => (
    <form aria-label="Filter">
      <RangeSlider {...args} name="swatches" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(
      new FormData(form as HTMLFormElement).getAll("swatches"),
    ).toEqual(["20", "60"]);
  },
};

/**
 * Forced colors drops the track and fill backgrounds, so the track keeps an edge and the
 * chosen span is painted in the system highlight; outside it the fill is the tone.
 */
export const SpanShowsInForcedColors: Story = {
  args: { hideFields: true },
  play: async ({ canvasElement }) => {
    const track = getComputedStyle(
      canvasElement.querySelector('[data-slot="range-slider-track"]')!,
    );
    const fill = getComputedStyle(
      canvasElement.querySelector('[data-slot="range-slider-fill"]')!,
    );
    await expect(fill.backgroundColor).not.toBe(track.backgroundColor);
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    await expect(track.borderTopWidth).not.toBe("0px");
    /* A probe painted Highlight gives the color the fill must match. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Highlight";
    canvasElement.append(probe);
    const highlight = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(fill.backgroundColor).toBe(highlight);
  },
};

/**
 * Without the typed fields there is no other way to set a bound, so each thumb's hit
 * area is at least 24px across even at the smallest size: a press 11.5px from its
 * center still lands on it.
 */
export const HitAreaIsAtLeast24Pixels: Story = {
  args: { hideFields: true, size: "xs", value: [10, 90] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Swatches minimum", "Swatches maximum"]) {
      const thumb = canvas.getByRole("slider", { name });
      const rect = thumb.getBoundingClientRect();
      const [x, y] = [rect.left + rect.width / 2, rect.top + rect.height / 2];
      await expect(rect.width).toBeLessThan(24);
      for (const [dx, dy] of [
        [0, -11.5],
        [0, 11.5],
        [-11.5, 0],
        [11.5, 0],
      ] as const) {
        await expect(document.elementFromPoint(x + dx, y + dy)).toBe(thumb);
      }
    }
  },
};

/** Commits on letting go of a key that moved a thumb; Tab alone commits nothing. */
export const CommitsWhenLetGo: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(args.onValueCommit).not.toHaveBeenCalled();
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    await userEvent.keyboard("{PageUp}");
    await expect(minimum).toHaveAttribute("aria-valuenow", "30");
    await expect(args.onValueCommit).toHaveBeenLastCalledWith([30, 60]);
  },
};

/** A press on the bare track jumps the nearer thumb there, focuses it and keeps dragging. */
export const TrackPressDrags: Story = {
  args: { hideFields: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector<HTMLElement>(
      '[data-slot="range-slider-track"]',
    );
    const maximum = canvas.getByRole("slider", { name: "Swatches maximum" });
    await expect(track).not.toBeNull();
    const box = (track as HTMLElement).getBoundingClientRect();
    const isRightToLeft = document.documentElement.dir === "rtl";
    const at = (fraction: number) =>
      isRightToLeft
        ? box.right - box.width * fraction
        : box.left + box.width * fraction;
    const y = box.top + box.height / 2;
    fireEvent.pointerDown(track as HTMLElement, {
      clientX: at(0.8),
      clientY: y,
      pointerId: 1,
    });
    await expect(maximum).toHaveFocus();
    await expect(Number(maximum.getAttribute("aria-valuenow"))).toBeGreaterThan(
      70,
    );
    /* The drag continues on the thumb the press picked. */
    fireEvent.pointerMove(maximum, {
      clientX: at(0.95),
      clientY: y,
      pointerId: 1,
    });
    await expect(Number(maximum.getAttribute("aria-valuenow"))).toBeGreaterThan(
      90,
    );
    fireEvent.pointerUp(maximum, {
      clientX: at(0.95),
      clientY: y,
      pointerId: 1,
    });
    await expect(args.onValueCommit).toHaveBeenCalledOnce();
  },
};

/**
 * In right to left the low thumb sits right of the high one, ArrowLeft raises the
 * value, and a press near the left end of the track moves the high thumb.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { hideFields: true },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const low = canvas.getByRole("slider", { name: "Swatches minimum" });
    const high = canvas.getByRole("slider", { name: "Swatches maximum" });
    await expect(low.getBoundingClientRect().left).toBeGreaterThan(
      high.getBoundingClientRect().right,
    );

    low.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(low).toHaveAttribute("aria-valuenow", "21");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(low).toHaveAttribute("aria-valuenow", "19");

    const track = canvasElement.querySelector(
      '[data-slot="range-slider-track"]',
    )!;
    const box = track.getBoundingClientRect();
    fireEvent.pointerDown(track, {
      clientX: box.left + box.width * 0.1,
      clientY: box.top + box.height / 2,
    });
    /* 10% from the left in right to left is 90 on the span: the high thumb's side. */
    await expect(high).toHaveAttribute("aria-valuenow", "90");
    await expect(low).toHaveAttribute("aria-valuenow", "19");
  },
};
