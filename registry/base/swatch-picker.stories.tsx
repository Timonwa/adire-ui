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
    label: { control: "text", description: "Group name for assistive tech" },
    value: {
      control: "select",
      options: ["", ...SWATCHES.map((swatch) => swatch.key)],
      description: "Selected swatch key; empty = none",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Swatch diameter",
    },
    getSwatchLabel: {
      control: false,
      description: "Rewords each swatch's accessible name",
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
 * `getSwatchLabel` rewrites each swatch's accessible name — for a picker whose
 * colours mean something in your app, or a UI that isn't in English. The hue name
 * is passed in, so the wording stays tied to the colour.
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
   and keyboard behaviour, setting only what that behaviour needs in order to happen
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
