import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { SwatchPicker } from "@/ui/base/swatch-picker";
import {
  SIZES,
  SWATCHES,
  SWATCH_TOKENS,
  type SwatchKey,
} from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/SwatchPicker",
  component: SwatchPicker,
  args: {
    label: "Label color",
    size: "md",
    value: "",
    onValueChange: () => {},
  },
  argTypes: {
    label: {
      control: "text",
      description:
        'Names the group for screen readers, such as "Pattern color". It isn\'t shown.',
    },
    value: {
      control: "select",
      options: ["", ...SWATCHES.map((swatch) => swatch.key)],
      description:
        "The chosen swatch's key, such as `teal`, or an empty string for none.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Sets each swatch's diameter. The hit area stays at least 24px at every size.",
    },
    getSwatchLabel: {
      control: false,
      description:
        "Returns a swatch's accessible name from its English hue name, to translate the names or say what each color means.",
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
              background: SWATCH_TOKENS[color],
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

/** Pick, see the key it hands back painted with its token, toggle off by clicking again. */
export const Default: Story = {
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

/** Swatch diameter. Larger steps are easier to hit on a touch screen. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <SwatchPicker
          {...args}
          key={size}
          size={size}
          label={`Swatches ${size}`}
        />
      ))}
    </div>
  ),
};

/**
 * `getSwatchLabel` rewrites each swatch's accessible name, for a picker whose colors
 * mean something in your app or an interface that isn't in English. The hue name is
 * passed in, so the wording stays tied to the color.
 */
export const CustomSwatchLabels: Story = {
  args: { getSwatchLabel: (label: string) => `${label} label` },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Teal label" }),
    ).toBeVisible();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The group is named; every swatch has a hue name. */
export const EverySwatchIsNamed: Story = {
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

/** Every swatch is a button, so the palette is walkable by Tab and pressed by Enter. */
export const KeyboardPicks: Story = {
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

/** Given a `name`, the selected key is submitted with the form. */
export const SubmitsWithAForm: Story = {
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

/**
 * Below 24px a swatch's hit area still reaches 24px: the dot shrinks with density, the
 * target doesn't. A press just past the drawn edge still picks it.
 */
export const HitAreaIsAtLeast24Pixels: Story = {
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

/**
 * The colors are the content, so forced colors keeps them, and the chosen swatch keeps
 * a ring the others don't have.
 */
export const ColorsAndChoiceSurviveForcedColors: Story = {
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

/** In right to left the palette starts at the right: the first swatch is rightmost. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first, second] = within(canvasElement).getAllByRole("button");
    await expect(first!.getBoundingClientRect().left).toBeGreaterThan(
      second!.getBoundingClientRect().right,
    );
  },
};
