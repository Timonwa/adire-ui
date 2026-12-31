import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  expect,
  fireEvent,
  fn,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import {
  RangeSlider,
  type RangeSliderProps,
  type RangeSliderValue,
} from "@/ui/composites/range-slider";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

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
      options: [...BRAND_TONES],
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

const NAIRA = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

/** Two ends to drag along a track, or to type. */
export const Default: Story = {
  render: (args) => (
    <div style={{ width: "24rem", maxWidth: "100%" }}>
      <RangeSlider {...args} />
    </div>
  ),
};

/** Each tone the track and the ends can take. */
export const Tones: Story = {
  args: { hideFields: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {BRAND_TONES.map((tone) => (
        <ControlledRange
          {...args}
          key={tone}
          tone={tone}
          label={tone}
          initial={args.value}
        />
      ))}
    </div>
  ),
};

/** Each size sets the track, the ends and the fields together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {SIZES.map((size) => (
        <ControlledRange
          {...args}
          key={size}
          size={size}
          label={size}
          initial={args.value}
        />
      ))}
    </div>
  ),
};

/** `defaultValue` chooses the first range. */
export const Preselected: Story = {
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
};

/** `hideFields` leaves the track alone, for a narrow space such as a sidebar of filters. */
export const WithoutFields: Story = {
  args: { hideFields: true },
};

/** Money kept in kobo and shown in naira, with the sign inside each field. */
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
};

/** A unit after each number, which a screen reader also hears. */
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

/** `minStepsBetweenThumbs` keeps the two ends apart. */
export const KeepsAGap: Story = {
  args: { minStepsBetweenThumbs: 10 },
};

/** A range smaller than one still uses the whole track. */
export const NarrowSpan: Story = {
  args: { min: 0, max: 0.5, step: 0.05, value: [0.1, 0.4], hideFields: true },
};

/** Everything chosen, as a filter starts. */
export const FullSpan: Story = {
  args: { value: [0, 100] },
};

/** Guidance and a group-level error, wired through the fieldset. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Palettes with this many swatches are shown.",
    error: "Choose a range that includes at least one palette.",
  },
};

/** Nothing moves and nothing takes focus. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the fill inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-md **:data-[slot=range-slider-thumb]:border-violet-600 **:data-[slot=range-slider-fill]:bg-linear-to-r **:data-[slot=range-slider-fill]:from-violet-600 **:data-[slot=range-slider-fill]:to-fuchsia-600",
  },
};

/** The label names the group and the minimum thumb, which reads its value. */
export const NamesTheGroupAndItsEnds: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Swatches" })).toBeVisible();
    await expect(
      canvas.getByRole("slider", { name: "Swatches minimum" }),
    ).toHaveAttribute("aria-valuetext", "0");
  },
};

/** The thumb reads the price in naira, and the field shows the plain number. */
export const NamesReadTheFormattedValue: Story = {
  ...Money,
  tags: ["behavior", "!autodocs"],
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

/** The error is read with the group, without being announced as an alert. */
export const NamesReadTheError: Story = {
  ...WithDescriptionAndError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Described, not live: Fieldset's errors dropped role="alert" (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByRole("group")).toHaveAccessibleDescription(
      /at least one palette/,
    );
  },
};

/** Typing a bound moves its thumb; an out-of-range entry is clamped, never rejected. */
export const ActionsTypingANumberMovesItsEnd: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A press on the bare track jumps the nearer thumb there, focuses it and keeps dragging. */
export const ActionsPressingTheTrackDragsAnEnd: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Commits on letting go of a key that moved a thumb; Tab alone commits nothing. */
export const ActionsReportWhenLetGo: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Each thumb drags on its own, stops at the other one, and reports once when let go. */
export const ActionsDraggingAThumb: Story = {
  tags: ["behavior", "!autodocs"],
  args: { hideFields: true },
  /* Firefox refuses to capture a pointer the browser didn't make, as a test's isn't. */
  beforeEach: () => {
    const capture = spyOn(
      Element.prototype,
      "setPointerCapture",
    ).mockImplementation(() => {});
    return () => capture.mockRestore();
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvasElement
      .querySelector('[data-slot="range-slider-track"]')!
      .getBoundingClientRect();
    const isRightToLeft = document.documentElement.dir === "rtl";
    const at = (fraction: number) => ({
      pointerId: 1,
      clientY: box.top + box.height / 2,
      clientX: isRightToLeft
        ? box.right - box.width * fraction
        : box.left + box.width * fraction,
    });
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    const maximum = canvas.getByRole("slider", { name: "Swatches maximum" });
    /* A pointer passing over a thumb nobody pressed moves nothing. */
    fireEvent.pointerMove(minimum, at(0.5));
    fireEvent.pointerUp(minimum, at(0.5));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(args.onValueCommit).not.toHaveBeenCalled();

    fireEvent.pointerDown(minimum, at(0.2));
    fireEvent.pointerMove(minimum, at(0.4));
    await expect(minimum).toHaveAttribute("aria-valuenow", "40");
    fireEvent.pointerMove(minimum, at(0.9));
    await expect(minimum).toHaveAttribute("aria-valuenow", "60");
    await expect(maximum).toHaveAttribute("aria-valuenow", "60");
    fireEvent.pointerUp(minimum, at(0.9));
    await expect(args.onValueCommit).toHaveBeenCalledOnce();

    fireEvent.pointerDown(maximum, at(0.6));
    fireEvent.pointerMove(maximum, at(0.8));
    fireEvent.pointerUp(maximum, at(0.8));
    await expect(args.onValueCommit).toHaveBeenLastCalledWith([60, 80]);
  },
};

/** Arrows step, Page keys leap, Home and End reach the bounds; a thumb never crosses the other. */
export const KeyboardMovesBothEnds: Story = {
  tags: ["behavior", "!autodocs"],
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

/** On the maximum thumb, Home stops at the minimum thumb and End reaches the end; a letter does nothing. */
export const KeyboardMovesTheMaximum: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const maximum = within(canvasElement).getByRole("slider", {
      name: "Swatches maximum",
    });
    maximum.focus();
    await userEvent.keyboard("a");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Home}");
    await expect(maximum).toHaveAttribute("aria-valuenow", "20");
    await userEvent.keyboard("{End}");
    await expect(maximum).toHaveAttribute("aria-valuenow", "100");
  },
};

/** It starts on the default range. Page Up moves the minimum by ten and tells the app. */
export const KeyboardPageUpMovesTen: Story = {
  ...Preselected,
  tags: ["behavior", "!autodocs"],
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

/** End takes the minimum as far as the gap allows and no farther. */
export const KeyboardStopsAtTheGap: Story = {
  ...KeepsAGap,
  tags: ["behavior", "!autodocs"],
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

/** Turned off, neither the keys, a drag nor a press on the track moves a thumb. */
export const StatesDisabledStaysPut: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true, hideFields: true },
  play: async ({ args, canvasElement }) => {
    const minimum = within(canvasElement).getByRole("slider", {
      name: "Swatches minimum",
    });
    const track = canvasElement.querySelector(
      '[data-slot="range-slider-track"]',
    )!;
    const box = track.getBoundingClientRect();
    const middle = { pointerId: 1, clientX: box.left + box.width / 2 };
    await expect(minimum).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(minimum, { key: "End" });
    fireEvent.pointerDown(minimum, middle);
    fireEvent.pointerMove(minimum, middle);
    fireEvent.pointerDown(track, middle);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(minimum).toHaveAttribute("aria-valuenow", "20");
  },
};

/**
 * Forced colors drops the track and fill backgrounds, so the track keeps an edge and the
 * chosen span is painted in the system highlight; outside it the fill is the tone.
 */
export const StatesRangeShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The minimum thumb is announced as disabled and its field is disabled. */
export const StatesDisabledCoversThumbsAndFields: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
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

/** Given a `name`, both bounds are submitted with the form, low then high. */
export const FormsSendBothNumbers: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form aria-label="Filter">
      <RangeSlider {...args} name="swatches" defaultValue={[20, 60]} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(
      new FormData(form as HTMLFormElement).getAll("swatches"),
    ).toEqual(["20", "60"]);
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
      <RangeSlider {...args} name="choice" defaultValue={[20, 60]} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const field = canvas.getByRole("textbox", { name: "Maximum" });
    await userEvent.clear(field);
    await userEvent.type(field, "75");
    await expect(sent()).toEqual(["20", "75"]);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["20", "60"]));
    await waitFor(() => expect(field).toHaveValue("60"));
    await waitFor(() =>
      expect(
        canvas.getByRole("slider", { name: "Swatches maximum" }),
      ).toHaveAttribute("aria-valuenow", "60"),
    );
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith([20, 60]),
    );
  },
};

/**
 * Without the typed fields there is no other way to set a bound, so each thumb's hit
 * area is at least 24px across even at the smallest size: a press 11.5px from its
 * center still lands on it.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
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

/** There are no number fields beside the track. */
export const LayoutHidesTheFields: Story = {
  ...WithoutFields,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};

/** On a range smaller than one, each thumb sits at its share of the track. */
export const LayoutNarrowSpanUsesTheWholeTrack: Story = {
  ...NarrowSpan,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const minimum = canvas.getByRole("slider", { name: "Swatches minimum" });
    const maximum = canvas.getByRole("slider", { name: "Swatches maximum" });
    await expect(minimum.style.insetInlineStart).toBe("20%");
    await expect(maximum.style.insetInlineStart).toBe("80%");
  },
};

/**
 * In right to left the low thumb sits right of the high one, ArrowLeft raises the
 * value, and a press near the left end of the track moves the high thumb.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
