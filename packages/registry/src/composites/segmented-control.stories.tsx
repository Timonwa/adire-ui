import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SEGMENTED_CONTROL_ORIENTATIONS,
  SegmentedControl,
  type SegmentedControlOption,
} from "@/ui/composites/segmented-control";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

const SORTS: SegmentedControlOption[] = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Popular" },
  { value: "price", label: "Price" },
];

const GridIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </svg>
);

const ListIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h18" />
    <path d="M3 12h18" />
    <path d="M3 18h18" />
  </svg>
);

const meta = {
  title: "Composites/Disclosure/SegmentedControl",
  component: SegmentedControl,
  args: {
    label: "Sort by",
    options: SORTS,
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The `<legend>` that names the group: what the reader is choosing",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the legend from view; screen readers still read it",
    },
    hideOptionLabels: {
      control: "boolean",
      description:
        "Shows each option as its icon alone, with its label as the accessible name",
    },
    options: {
      control: "object",
      description: "The options, in order, each with a `value` and a `label`",
    },
    name: {
      control: "text",
      description:
        "The `name` of every radio inside, and the key a form submits the value under; generated when you leave it out",
    },
    orientation: {
      control: "inline-radio",
      options: [...SEGMENTED_CONTROL_ORIENTATIONS],
      description: "Lays the options out in a row, or in a column",
    },
    readOnly: {
      control: "boolean",
      description:
        "Shows the choice but stops it changing; the chosen option stays focusable and submits",
    },
    defaultValue: {
      control: "text",
      description:
        "The option chosen at first, when you don't keep the value; the first that isn't disabled when you leave it out",
    },
    value: {
      control: false,
      description:
        "The chosen value, when you keep it; pair it with `onValueChange`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each option's height, padding, text size and icon size",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The track's corners; the selected option sits one step tighter",
    },
    fullWidth: {
      control: "boolean",
      description:
        "Fills the container and shares the width between the options",
    },
    disabled: {
      control: "boolean",
      description: "Disables every option through the `<fieldset>`",
    },
    onValueChange: {
      control: false,
      description:
        "Called with the option's `value` when the reader chooses one",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A few choices side by side, with one always chosen: the first, unless you say otherwise. */
export const Default: Story = {};

/** Each size sets the options' padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <SegmentedControl {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** The corners of the control and of the chosen option, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <SegmentedControl
          {...args}
          key={radius}
          radius={radius}
          label={radius}
        />
      ))}
    </div>
  ),
};

/** `defaultValue` chooses the first answer. */
export const Preselected: Story = {
  args: { defaultValue: "popular" },
};

/** An icon beside each word. */
export const WithIcons: Story = {
  args: {
    label: "View",
    options: [
      { value: "grid", label: "Grid", icon: <GridIcon /> },
      { value: "list", label: "List", icon: <ListIcon /> },
    ],
  },
};

/**
 * `hideOptionLabels` leaves the icons alone, where there's no room for words. Each word
 * stays as the option's name and its tip.
 */
export const IconsOnly: Story = {
  args: {
    label: "View",
    hideLabel: true,
    hideOptionLabels: true,
    options: [
      { value: "grid", label: "Grid", icon: <GridIcon /> },
      { value: "list", label: "List", icon: <ListIcon /> },
    ],
  },
};

/** `hideLabel` hides the question on screen. A screen reader still reads it. */
export const HiddenLabel: Story = {
  args: { hideLabel: true },
};

/** A longer set, as a picker for a date range uses. */
export const ManyOptions: Story = {
  args: {
    label: "Period",
    defaultValue: "1m",
    options: ["1d", "1w", "1m", "3m", "1y", "All"].map((v) => ({
      value: v.toLowerCase(),
      label: v,
    })),
  },
};

/** `fullWidth` fills the space and shares it between the options. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  render: (args) => (
    <div style={{ maxWidth: "24rem" }}>
      <SegmentedControl {...args} />
    </div>
  ),
};

/** The options in a column, such as in a narrow sidebar. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** The choice shown but locked, such as on a page the reader can't edit. */
export const ReadOnly: Story = {
  args: { readOnly: true },
};

/** One option unavailable while the rest stay pickable. */
export const WithADisabledOption: Story = {
  args: {
    options: [
      { value: "newest", label: "Newest" },
      { value: "popular", label: "Popular", disabled: true },
      { value: "price", label: "Price" },
    ],
  },
};

/** The whole control is locked, with the current choice still readable. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the group, here with a fully round track. */
export const CustomClasses: Story = {
  args: {
    className:
      "*:data-[slot=segmented-control-track]:rounded-full *:data-[slot=segmented-control-track]:bg-linear-to-r *:data-[slot=segmented-control-track]:from-violet-500/30 *:data-[slot=segmented-control-track]:to-fuchsia-500/30 *:data-[slot=segmented-control-track]:p-1.5 **:data-[slot=segmented-control-item]:rounded-full [--accent-text:var(--color-violet-700)] dark:[--accent-text:var(--color-violet-300)]",
  },
};

/** An option shown as an icon keeps its word as its name and its tip, and can still be chosen. */
export const NamesIconsByTheirWord: Story = {
  ...IconsOnly,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("radio", { name: "List" });
    await expect(
      canvasElement.querySelector(`label[for="${list.id}"]`),
    ).toHaveAttribute("title", "List");
    await userEvent.click(list);
    await expect(list).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Grid" })).not.toBeChecked();
  },
};

/** The group keeps its name when the label is hidden. */
export const NamesTheGroupByAHiddenLabel: Story = {
  ...HiddenLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Sort by" })).toBeVisible();
  },
};

/** The app keeps the choice, with `value` and `onValueChange`. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onValueChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState("popular");
    return (
      <SegmentedControl
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Price"));
    await expect(args.onValueChange).toHaveBeenCalledWith("price");
    await expect(canvas.getByRole("radio", { name: "Price" })).toBeChecked();
  },
};

/** Two controls with no `name` of their own don't share one choice. */
export const ActionsEachControlKeepsItsOwnChoice: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <SegmentedControl {...args} label="Patterns" />
      <SegmentedControl {...args} label="Dyers" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = (name: string) =>
      within(within(canvasElement).getByRole("group", { name }));
    await userEvent.click(group("Dyers").getByText("Price"));
    await expect(
      group("Dyers").getByRole("radio", { name: "Price" }),
    ).toBeChecked();
    await expect(
      group("Patterns").getByRole("radio", { name: "Newest" }),
    ).toBeChecked();
  },
};

/** The first option starts out chosen. Pressing another one moves the choice to it. */
export const ActionsChoosingMovesTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Sort by" });
    await expect(group).toBeVisible();
    const radios = canvas.getAllByRole("radio");
    await expect(radios).toHaveLength(3);
    await expect(canvas.getByRole("radio", { name: "Newest" })).toBeChecked();

    await userEvent.click(canvas.getByText("Price"));
    await expect(canvas.getByRole("radio", { name: "Price" })).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "Newest" }),
    ).not.toBeChecked();
  },
};

/** Arrow keys move the selection, because a radio group already does that. */
export const KeyboardMovesTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("radio", { name: "Newest" });
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Popular" })).toBeChecked();
  },
};

/** With nothing passed, an option the reader can't use is never the one chosen. */
export const StatesStartsOnTheFirstAvailableOption: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    options: [
      { value: "newest", label: "Newest", disabled: true },
      { value: "popular", label: "Popular" },
      { value: "price", label: "Price" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Popular" })).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "Newest" }),
    ).not.toBeChecked();
  },
};

/** With `hideOptionLabels`, an option that has no icon keeps its word. */
export const StatesOptionWithoutAnIconKeepsItsWord: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: "View",
    hideLabel: true,
    hideOptionLabels: true,
    options: [
      { value: "grid", label: "Grid", icon: <GridIcon /> },
      { value: "table", label: "Table" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Table")).not.toHaveClass("sr-only");
    await expect(canvas.getByText("Grid")).toHaveClass("sr-only");
  },
};

/**
 * In forced colors the chosen segment takes the system's selection colors and keeps its
 * words: the browser's backplate would otherwise hide the HighlightText label.
 */
export const StatesChoiceShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const checked =
      canvasElement.querySelector<HTMLInputElement>("input:checked")!;
    const segment = checked.nextElementSibling!;
    const style = getComputedStyle(segment);
    if (!window.matchMedia("(forced-colors: active)").matches) {
      await expect(style.forcedColorAdjust).not.toBe("none");
      return;
    }
    await expect(style.forcedColorAdjust).toBe("none");
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Highlight";
    probe.style.color = "HighlightText";
    canvasElement.append(probe);
    const system = getComputedStyle(probe);
    await expect(style.backgroundColor).toBe(system.backgroundColor);
    await expect(style.color).toBe(system.color);
    probe.remove();
  },
};

/** The default option starts out chosen in place of the first. */
export const StatesStartsOnTheDefault: Story = {
  ...Preselected,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Popular" })).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "Newest" }),
    ).not.toBeChecked();
  },
};

/** The option that isn't available is disabled. */
export const StatesDisabledOptionIsMarked: Story = {
  ...WithADisabledOption,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Popular" })).toBeDisabled();
  },
};

/** A form reset leaves the choice alone when the app controls it, so the control still shows what the app holds. */
export const FormsResetKeepsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sort, setSort] = useState("newest");
    return (
      <form
        aria-label="Order"
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
      >
        <SegmentedControl
          {...args}
          name="sort"
          value={sort}
          onValueChange={setSort}
        />
        <button type="reset">Start over</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const onReset = fn();
    form.addEventListener("reset", onReset);
    const choice = canvas.getByRole("radio", { name: "Price" });
    await userEvent.click(choice);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await expect(onReset).toHaveBeenCalledOnce();
    await waitFor(() => expect(choice).toBeChecked());
    await expect(new FormData(form).get("sort")).toBe("price");
  },
};

/** In a space too narrow for the row, choosing a half-hidden option brings all of it into view. */
export const LayoutChosenOptionScrollsIntoView: Story = {
  ...ManyOptions,
  tags: ["behavior", "!autodocs"],
  args: { ...ManyOptions.args, onValueChange: fn() },
  render: (args) => (
    <div style={{ maxWidth: "9rem" }}>
      <SegmentedControl {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector(
      '[data-slot="segmented-control-track"]',
    )!;
    const option = canvas.getByText("All").closest("label")!;
    /* The row runs off its end edge, which is the left one in right-to-left. */
    const isRtl = document.documentElement.dir === "rtl";
    const cutOff = () => {
      const row = track.getBoundingClientRect();
      const box = option.getBoundingClientRect();
      return isRtl ? row.left - box.left : box.right - row.right;
    };
    /* Half-hidden, because the browser already shows a chosen option that's fully out of view. */
    track.scrollLeft += (cutOff() - option.offsetWidth / 2) * (isRtl ? -1 : 1);
    await expect(cutOff()).toBeGreaterThan(5);
    await userEvent.click(option);
    /* Under a pixel, for rounding at a fractional scroll position. */
    await waitFor(() => expect(cutOff()).toBeLessThan(1));
  },
};

/**
 * In right-to-left the first segment sits at the right. The native radios also swap
 * ArrowLeft and ArrowRight there, but a story's key presses go through user-event,
 * which doesn't model that, so the real key is checked in the screen-reader tests.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const left = (text: string) =>
      within(canvasElement)
        .getByText(text)
        .closest("label")!
        .getBoundingClientRect().left;
    await expect(left("Newest")).toBeGreaterThan(left("Popular"));
    await expect(left("Popular")).toBeGreaterThan(left("Price"));
  },
};
