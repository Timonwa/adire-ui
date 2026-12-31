import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { SwatchPicker } from "@/ui/base/swatch-picker";
import {
  RADIUS_STEPS,
  SIZES,
  SWATCHES,
  SWATCH_COLORS,
  type SwatchKey,
} from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/SwatchPicker",
  component: SwatchPicker,
  args: {
    label: "Label color",
    onValueChange: fn(),
  },
  argTypes: {
    swatches: {
      control: false,
      description:
        "The colors to pick from, in order, each with a `key`, a CSS `color`, a `label` and an optional `disabled`. Defaults to `SWATCHES`.",
    },
    defaultValue: {
      control: false,
      description:
        "The swatch chosen at first when `value` isn't passed, so the picker keeps its own state.",
    },
    columns: {
      control: { type: "number", min: 1 },
      description:
        "Lays the swatches out in this many columns, and the up and down arrow keys move by a row. Without it, the swatches wrap in a row.",
    },
    disabled: {
      control: "boolean",
      description:
        "Stops every swatch being picked, and leaves the value out of a form.",
    },
    label: {
      control: "text",
      description:
        'Names the group for screen readers, such as "Pattern color". It isn\'t shown.',
    },
    value: {
      control: "select",
      options: ["", ...SWATCHES.map((swatch) => swatch.key)],
      description:
        "The chosen swatch's key, such as `teal`, or an empty string for none. Pass it with `onValueChange` to control the picker.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Sets each swatch's diameter. The hit area stays at least 24px at every size.",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "Rounds each swatch's corners: `full` for circles, down to `none` for squares.",
    },
    showCheck: {
      control: "boolean",
      description:
        "Draws a check mark on the chosen swatch, along with the ring around it.",
    },
    getSwatchLabel: {
      control: false,
      description:
        "Returns a swatch's accessible name from its `label`, to translate the names or say what each color means.",
    },
    onValueChange: {
      control: false,
      description:
        "Called with the key of the swatch the reader picks, or an empty string when they press the chosen swatch again to clear it.",
    },
    name: {
      control: "text",
      description:
        "Submits the chosen key with a form under this name, through a hidden input.",
    },
  },
} satisfies Meta<typeof SwatchPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

function PickerDemo({
  size,
}: {
  size?: Parameters<typeof SwatchPicker>[0]["size"];
}) {
  const [color, setColor] = useState<SwatchKey | "">("");
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <SwatchPicker
        label="Label color"
        value={color}
        onValueChange={setColor}
        size={size}
      />
      <output>
        {color ? (
          <span
            style={{
              background: SWATCH_COLORS[color],
              color: "white",
              padding: "0.125rem 0.5rem",
              borderRadius: "1rem",
              fontSize: "0.875rem",
            }}
          >
            {color}
          </span>
        ) : (
          "none"
        )}
      </output>
    </div>
  );
}

/** Pick a color, and press it again to clear it. */
export const Default: Story = {};

/** Each size of the swatches. A larger one is easier to hit on a touch screen. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <SwatchPicker {...args} size={size} label={`Color, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** Each step of `radius`, from squares to circles. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <SwatchPicker {...args} radius={radius} label={`Color, ${radius}`} />
        </div>
      ))}
    </div>
  ),
};

/** `defaultValue` chooses the first color. */
export const Preselected: Story = {
  args: { value: undefined, defaultValue: "green" },
};

/** `columns` lays the swatches out in a grid of that many columns. */
export const Grid: Story = {
  args: { columns: 4 },
};

/** `showCheck` draws a check mark on the chosen swatch, which reads on a light or a dark color. */
export const WithACheckMark: Story = {
  args: { value: undefined, defaultValue: "teal", showCheck: true },
};

/** `swatches` takes any colors, each with its own key, color and name. */
export const WithYourOwnColors: Story = {
  args: {
    value: undefined,
    swatches: [
      { key: "indigo", color: "#1f2a6b", label: "Indigo" },
      { key: "kola", color: "#8a4b1c", label: "Kola nut" },
      { key: "cassava", color: "#f1e6c8", label: "Cassava starch" },
      { key: "camwood", color: "#9b2d20", label: "Camwood" },
    ],
  },
};

/**
 * `getSwatchLabel` names each swatch, for colors that mean something in your app or a
 * page that isn't in English.
 */
export const WithYourOwnNames: Story = {
  args: { getSwatchLabel: (label: string) => `${label} label` },
};

/** A swatch with `disabled` stays in the set but can't be picked. */
export const WithADisabledSwatch: Story = {
  args: {
    swatches: SWATCHES.map((swatch) =>
      swatch.key === "amber" ? { ...swatch, disabled: true } : swatch,
    ),
  },
};

/** `disabled` stops every swatch being picked. */
export const Disabled: Story = {
  args: { disabled: true, value: "teal" },
};

/** `className` on the component reaches the swatches inside it, here turned into diamonds. */
export const CustomClasses: Story = {
  args: {
    className:
      "gap-5 p-2 **:data-[slot=swatch-picker-item]:rotate-45 **:data-[slot=swatch-picker-item]:rounded-sm",
  },
};

/** The group is named; every swatch has a hue name. */
export const NamesEverySwatch: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <PickerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Label color" }),
    ).toBeVisible();
    for (const name of [
      "Light gray",
      "Gray",
      "Brown",
      "Orange",
      "Amber",
      "Green",
      "Teal",
      "Blue",
      "Purple",
      "Pink",
      "Red",
    ]) {
      await expect(canvas.getByRole("button", { name })).toBeVisible();
    }
  },
};

/** A screen reader hears the name that getSwatchLabel returns for each swatch. */
export const NamesComeFromGetSwatchLabel: Story = {
  ...WithYourOwnNames,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Teal label" }),
    ).toBeVisible();
  },
};

/** The app keeps the color, such as to show it on a label. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <PickerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const teal = canvas.getByRole("button", { name: "Teal" });
    await userEvent.click(teal);
    await expect(
      canvas.getByRole("button", { name: "Teal", pressed: true }),
    ).toBeVisible();
    await expect(canvas.getByText("teal")).toBeVisible();
    /* Clicking the selected swatch clears the choice. */
    await userEvent.click(teal);
    await expect(canvas.getByText("none")).toBeVisible();
  },
};

/** Pressing a swatch picks it, and pressing it again clears the choice. */
export const ActionsPressAgainClearsTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const teal = canvas.getByRole("button", { name: "Teal" });
    await userEvent.click(teal);
    await expect(teal).toHaveAttribute("aria-pressed", "true");
    /* Clicking the selected swatch clears the choice. */
    await userEvent.click(teal);
    await expect(teal).toHaveAttribute("aria-pressed", "false");
  },
};

/** The starting color is picked at first. Pressing another swatch picks that one instead and tells the app. */
export const ActionsPickReplacesTheStartingColor: Story = {
  ...Preselected,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Green", pressed: true }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Blue" }));
    await expect(
      canvas.getByRole("button", { name: "Blue", pressed: true }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Green", pressed: false }),
    ).toBeVisible();
    await expect(args.onValueChange).toHaveBeenCalledWith("blue");
  },
};

/** Your own swatches replace the default ones, and picking one tells the app its key. */
export const ActionsPickOneOfYourOwnColors: Story = {
  ...WithYourOwnColors,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("button")).toHaveLength(4);
    /* The default pattern is gone, not added to. */
    await expect(canvas.queryByRole("button", { name: "Teal" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Kola nut" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("kola");
  },
};

/** Tab reaches the first swatch, and Enter picks it. */
export const KeyboardPicks: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onValueChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const first = canvas.getAllByRole("button")[0];
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenCalledWith("light-gray");
  },
};

/**
 * The swatches are one Tab stop: the arrow keys move between them and wrap, Home and End
 * jump to the ends, and a disabled swatch is stepped over.
 */
export const KeyboardArrowsMoveBetweenSwatches: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    swatches: SWATCHES.map((swatch) =>
      swatch.key === "gray" ? { ...swatch, disabled: true } : swatch,
    ),
  },
  render: (args) => (
    <>
      <SwatchPicker {...args} />
      <button type="button">After</button>
    </>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const swatch = (name: string) => canvas.getByRole("button", { name });
    /* The horizontal arrows follow the reading order, so they swap in right to left. */
    const rtl = document.documentElement.dir === "rtl";
    const next = rtl ? "{ArrowLeft}" : "{ArrowRight}";
    const prev = rtl ? "{ArrowRight}" : "{ArrowLeft}";
    await userEvent.tab();
    await expect(swatch("Light gray")).toHaveFocus();
    /* Gray is disabled, so the arrow skips to Brown. */
    await userEvent.keyboard(next);
    await expect(swatch("Brown")).toHaveFocus();
    await userEvent.keyboard(`${prev}${prev}`);
    await expect(swatch("Red")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(swatch("Light gray")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(swatch("Red")).toHaveFocus();
    /* Moving focus picks nothing. */
    await expect(args.onValueChange).not.toHaveBeenCalled();
    /* One Tab leaves the whole set. */
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    /* Shift+Tab comes back to the swatch focused last. */
    await userEvent.tab({ shift: true });
    await expect(swatch("Red")).toHaveFocus();
  },
};

/** With `columns`, the up and down arrows move by a row and stop at the first and last rows. */
export const KeyboardArrowsMoveByRowInAGrid: Story = {
  tags: ["behavior", "!autodocs"],
  args: { columns: 4 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const swatch = (name: string) => canvas.getByRole("button", { name });
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect(swatch("Amber")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(swatch("Purple")).toHaveFocus();
    /* No row below the last, so focus stays. */
    await userEvent.keyboard("{ArrowDown}");
    await expect(swatch("Purple")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expect(swatch("Light gray")).toHaveFocus();
  },
};

/**
 * The colors are the content, so forced colors keeps them, and the chosen swatch keeps
 * a ring the others don't have.
 */
export const StatesColorsAndChoiceSurviveForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  args: { value: "teal" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = (name: string) =>
      getComputedStyle(canvas.getByRole("button", { name }));
    await expect(style("Teal").boxShadow).not.toBe(style("Blue").boxShadow);
    await expect(style("Red").backgroundColor).not.toBe(
      style("Blue").backgroundColor,
    );
    /* Only forced colors reads the property; WebKit has no forced colors at all. */
    if (window.matchMedia("(forced-colors: active)").matches) {
      await expect(style("Teal").forcedColorAdjust).toBe("none");
    }
  },
};

/** The check mark is on the chosen swatch alone, moves with the choice, and leaves its name as it was. */
export const StatesCheckFollowsTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithACheckMark.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marks = () =>
      canvasElement.querySelectorAll('[data-slot="swatch-picker-check"]');
    const teal = canvas.getByRole("button", { name: "Teal" });
    const red = canvas.getByRole("button", { name: "Red" });
    await expect(marks()).toHaveLength(1);
    await expect(teal.contains(marks()[0] ?? null)).toBe(true);
    await userEvent.click(red);
    await expect(marks()).toHaveLength(1);
    await expect(red.contains(marks()[0] ?? null)).toBe(true);
    await expect(red).toHaveAccessibleName("Red");
    await userEvent.click(red);
    await expect(marks()).toHaveLength(0);
  },
};

/** A disabled swatch is turned off while the others can still be picked. */
export const StatesDisabledSwatchLeavesTheRestOn: Story = {
  ...WithADisabledSwatch,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Amber" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Green" })).toBeEnabled();
  },
};

/** A disabled picker turns off every swatch, and clicking one tells the app nothing. */
export const StatesDisabledStopsEverySwatch: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    for (const button of canvas.getAllByRole("button")) {
      await expect(button).toBeDisabled();
    }
    await userEvent.click(canvas.getByRole("button", { name: "Blue" }), {
      pointerEventsCheck: 0,
    });
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Given a `name`, the selected key is submitted with the form. */
export const FormsSendTheColor: Story = {
  tags: ["behavior", "!autodocs"],
  args: { value: "brown" },
  render: (args) => (
    <form aria-label="Label">
      <SwatchPicker {...args} name="color" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("color")).toBe(
      "brown",
    );
  },
};

/** A disabled picker leaves its value out of the form, as a disabled native control does. */
export const FormsLeaveOutADisabledPicker: Story = {
  tags: ["behavior", "!autodocs"],
  args: { value: "brown", disabled: true },
  render: (args) => (
    <form aria-label="Label">
      <SwatchPicker {...args} name="color" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("color")).toBeNull();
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
      <SwatchPicker {...args} name="choice" defaultValue="teal" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const swatch = (name: string) => canvas.getByRole("button", { name });
    await userEvent.click(swatch("Gray"));
    await expect(sent()).toEqual(["gray"]);
    await expect(swatch("Gray")).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["teal"]));
    await waitFor(() =>
      expect(swatch("Teal")).toHaveAttribute("aria-pressed", "true"),
    );
    await waitFor(() =>
      expect(swatch("Gray")).toHaveAttribute("aria-pressed", "false"),
    );
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith("teal"),
    );
  },
};

/**
 * Below 24px a swatch's hit area still reaches 24px: the dot shrinks with density, the
 * target doesn't. A press just past the drawn edge still picks it.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
  args: { size: "xs", onValueChange: fn() },
  /* Padded, so every point around a swatch is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <SwatchPicker {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const teal = within(canvasElement).getByRole("button", { name: "Teal" });
    const rect = teal.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square around the swatch. */
    for (const [x, y] of [
      [centerX + 11.5, centerY],
      [centerX, centerY + 11.5],
      [centerX, centerY - 11.5],
    ] as const) {
      await expect(document.elementFromPoint(x, y)).toBe(teal);
    }
    await userEvent.click(document.elementFromPoint(centerX, centerY + 11.5)!);
    await expect(args.onValueChange).toHaveBeenCalledWith("teal");
  },
};

/** With four columns, the fifth swatch starts a second row right under the first. */
export const LayoutColumnsSetTheRows: Story = {
  ...Grid,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const [first, , , , fifth] = within(canvasElement).getAllByRole("button");
    /* The fifth swatch starts the second row, under the first. */
    await expect(fifth!.getBoundingClientRect().top).toBeGreaterThan(
      first!.getBoundingClientRect().bottom,
    );
    await expect(
      Math.abs(
        fifth!.getBoundingClientRect().left -
          first!.getBoundingClientRect().left,
      ),
    ).toBeLessThan(1);
  },
};

/**
 * In right to left the pattern starts at the right: the first swatch is rightmost, and
 * the left arrow moves on to the next swatch.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first, second] = within(canvasElement).getAllByRole("button");
    await expect(first!.getBoundingClientRect().left).toBeGreaterThan(
      second!.getBoundingClientRect().right,
    );
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(second).toHaveFocus();
  },
};
