import { type ComponentProps, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChoiceSwitch } from "@/ui/base/choice-switch";
import { SIZES, TONES } from "@/lib/utils/scales";

const BILLING: [
  { value: string; label: string },
  { value: string; label: string },
] = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
];

const meta = {
  title: "Base/Forms/ChoiceSwitch",
  component: ChoiceSwitch,
  args: {
    label: "View",
    options: BILLING,
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        'Names the group for screen readers, such as "Price". It isn\'t shown.',
    },
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The color the track fills with when the second option is chosen.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Sets the track, thumb and option label sizes together.",
    },
    disabled: {
      control: "boolean",
      description:
        "Stops both options from being chosen, and takes them out of the Tab order",
    },
    value: {
      control: false,
      description: "The chosen option's value, to control the choice",
    },
    defaultValue: {
      control: "text",
      description:
        "The option chosen at first, when you don't control the choice",
    },
    readOnly: {
      control: "boolean",
      description:
        "Keeps both options focusable and readable but stops the reader changing the choice",
    },
    onValueChange: {
      control: false,
      description: "Called with an option's value when it's chosen",
    },
  },
} satisfies Meta<typeof ChoiceSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

function BillingDemo(props: Partial<ComponentProps<typeof ChoiceSwitch>>) {
  const [period, setPeriod] = useState("grid");
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <ChoiceSwitch
        label="View"
        options={BILLING}
        value={period}
        onValueChange={setPeriod}
        {...props}
      />
      <output>Selected: {period}</output>
    </div>
  );
}

/** Click either label or the track: all three choose an option. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Grid" })).toBeChecked();
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByRole("radio", { name: "List" })).toBeChecked();
    await userEvent.click(canvas.getByText("Grid"));
    await expect(canvas.getByRole("radio", { name: "Grid" })).toBeChecked();
  },
};

/** The app keeps the value, such as to switch what the page shows. */
export const KeptByTheApp: Story = {
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByText("Selected: list")).toBeVisible();
    await userEvent.click(canvas.getByText("Grid"));
    await expect(canvas.getByText("Selected: grid")).toBeVisible();
  },
};

/**
 * The tone paints the selected half only; the unselected half stays neutral so the
 * choice reads at a glance.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {TONES.map((tone) => (
        <ChoiceSwitch
          {...args}
          key={tone}
          tone={tone}
          value="list"
          label={`${tone} billing period`}
        />
      ))}
    </div>
  ),
};

/**
 * Both halves scale as one control, which keeps the switch from splitting into two
 * buttons.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <ChoiceSwitch
          {...args}
          key={size}
          size={size}
          value="list"
          label={`${size} billing period`}
        />
      ))}
    </div>
  ),
};

/**
 * Neither half can be chosen, and both stay announced so the current one is still
 * readable.
 */
export const Disabled: Story = {
  args: { disabled: true, value: "list" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeDisabled();
    }
  },
};

/** No state of your own: the switch keeps its choice, starting from `defaultValue`. */
export const Uncontrolled: Story = {
  args: { defaultValue: "list" },
};

/** One option unavailable while the other stays open, such as a view a plan doesn't include. */
export const OneOptionDisabled: Story = {
  args: {
    options: [
      { value: "grid", label: "Grid" },
      { value: "list", label: "List", disabled: true },
    ],
  },
};

/** A choice the reader can see but not change. */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "list" },
};

/** It is a choice, not a switch: a named radiogroup with two radios. */
export const AnnouncedAsARadioGroup: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("radiogroup", { name: "View" }),
    ).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Grid" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "List" })).not.toBeChecked();
    /* No switch role anywhere — that ambiguity is the whole reason this exists. */
    await expect(canvas.queryByRole("switch")).not.toBeInTheDocument();
    /* The track is decoration: exactly two focusable controls (the radios). */
    await expect(canvasElement.querySelectorAll("button").length).toBe(0);
  },
};

/** Arrow keys move between options, like any radio group. */
export const KeyboardMovesSelection: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Grid" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByText("Selected: list")).toBeVisible();
  },
};

/* Which half of its track a toggle's thumb sits in, from element positions. */
function thumbSide(group: HTMLElement) {
  const track = group.querySelector('[data-slot="choice-switch-track"]')!;
  const thumb = group.querySelector('[data-slot="choice-switch-thumb"]')!;
  const middle = (rect: DOMRect) => rect.left + rect.width / 2;
  return middle(thumb.getBoundingClientRect()) >
    middle(track.getBoundingClientRect())
    ? "right"
    : "left";
}

/**
 * The choice reads from the thumb's side, not only from color. Forced colors drops
 * both fills, so there the thumb takes a system color and the track an outline.
 */
export const ChoiceReadsWithoutColor: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <ChoiceSwitch
        label="First"
        options={BILLING}
        value="grid"
        onValueChange={fn()}
      />
      <ChoiceSwitch
        label="Second"
        options={BILLING}
        value="list"
        onValueChange={fn()}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("radiogroup", { name: "First" });
    const second = canvas.getByRole("radiogroup", { name: "Second" });
    /* The first option sits at the reading start, so its side follows the direction. */
    const isRtl = getComputedStyle(first).direction === "rtl";
    await expect(thumbSide(first)).toBe(isRtl ? "right" : "left");
    await expect(thumbSide(second)).toBe(isRtl ? "left" : "right");
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    for (const group of [first, second]) {
      const track = getComputedStyle(
        group.querySelector('[data-slot="choice-switch-track"]')!,
      );
      const thumb = getComputedStyle(
        group.querySelector('[data-slot="choice-switch-thumb"]')!,
      );
      await expect(track.outlineStyle).toBe("solid");
      await expect(thumb.backgroundColor).not.toBe(track.backgroundColor);
    }
  },
};

/* Relative luminance of a computed color, read back through a canvas so any color
   syntax the theme uses (oklch, color-mix) arrives as sRGB. */
function luminance(color: string) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(one: string, two: string) {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

/**
 * The thumb is what shows the choice, so it holds 3:1 against the track (1.4.11) on
 * the neutral track and on every tone's fill, in each mode the pass renders.
 */
export const ThumbStandsOutFromTheTrack: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <ChoiceSwitch
        label="Neutral"
        options={BILLING}
        value="grid"
        onValueChange={fn()}
      />
      {TONES.map((tone) => (
        <ChoiceSwitch
          key={tone}
          label={tone}
          tone={tone}
          options={BILLING}
          value="list"
          onValueChange={fn()}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    /* Forced colors paints both with system colors; ChoiceReadsWithoutColor covers it. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const low = within(canvasElement)
      .getAllByRole("radiogroup")
      .map((group) => {
        const track = group.querySelector('[data-slot="choice-switch-track"]')!;
        const thumb = group.querySelector('[data-slot="choice-switch-thumb"]')!;
        const ratio = contrast(
          getComputedStyle(track).backgroundColor,
          getComputedStyle(thumb).backgroundColor,
        );
        return `${group.ariaLabel} ${ratio.toFixed(2)}:1`;
      })
      .filter((result) => Number.parseFloat(result.split(" ")[1]!) < 3);
    await expect(low).toEqual([]);
  },
};

/**
 * Uncontrolled, choosing an option moves the selection and reports it, with no `value`
 * held by the app.
 */
export const UncontrolledChooses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByRole("radio", { name: "List" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("list");
  },
};

/** A read-only switch keeps its choice when the other label or the track is clicked. */
export const ReadOnlyKeepsTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { readOnly: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radiogroup")).toHaveAttribute(
      "aria-readonly",
      "true",
    );
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByRole("radio", { name: "Grid" })).toBeChecked();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Option values with spaces still tie each label to its radio, since ids come from `useId`. */
export const ValuesWithSpaces: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    options: [
      { value: "retail price", label: "Retail" },
      { value: "wholesale price", label: "Wholesale" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Wholesale"));
    await expect(
      canvas.getByRole("radio", { name: "Wholesale" }),
    ).toBeChecked();
  },
};

/** In right to left the first option sits at the right, and the thumb moves left for the second. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "View" });
    await expect(
      canvas.getByText("Grid").getBoundingClientRect().left,
    ).toBeGreaterThan(canvas.getByText("List").getBoundingClientRect().right);
    await expect(thumbSide(group)).toBe("right");
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByText("Selected: list")).toBeVisible();
    /* The thumb slides there, so wait for the transition to settle. */
    await waitFor(() => expect(thumbSide(group)).toBe("left"));
  },
};
