import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Rating } from "@/ui/composites/rating";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/Rating",
  component: Rating,
  args: {
    label: "Rate the cloth",
    max: 5,
    defaultValue: 3,
    tone: "warning",
    size: "md",
    onValueChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "What's rated" },
    showLabel: {
      control: "boolean",
      description: "Shows the label above the stars",
    },
    max: { control: "number", description: "How many stars" },
    value: { control: false, description: "The rating, to control it" },
    defaultValue: { control: "number", description: "The rating at first" },
    onValueChange: {
      control: false,
      description: "Called with the new rating, or 0 when cleared",
    },
    clearable: {
      control: "boolean",
      description: "Lets the chosen star clear the rating",
    },
    readOnly: {
      control: "boolean",
      description: "Shows the rating as a picture with its value in words",
    },
    name: { control: "text", description: "The name the rating submits under" },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of a filled star",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each star's size",
    },
    labels: {
      control: false,
      description: "The words for the stars and the value",
    },
    disabled: { control: "boolean", description: "Turns every star off" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Five stars with three chosen. */
export const Default: Story = {};

/** The label shown above the stars. */
export const WithLabel: Story = {
  args: { showLabel: true },
};

/** A review's average, read-only, filled to a fraction and named in words. */
export const ReadOnly: Story = {
  args: { label: "Average rating", readOnly: true, defaultValue: 4.5 },
};

/** Every tone on the filled stars. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TONES.map((tone) => (
        <Rating
          key={tone}
          {...args}
          label={`Rate the cloth, ${tone}`}
          tone={tone}
        />
      ))}
    </div>
  ),
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Rating
          key={size}
          {...args}
          label={`Rate the cloth, ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/** Stars the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Each star is a radio named by its count in a group named by the label, and a click chooses it. */
export const ClickingAStarRates: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Rate the cloth" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: "3 stars" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "5 stars" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(5);
    await expect(canvas.getByRole("radio", { name: "5 stars" })).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "1 star" }),
    ).not.toBeChecked();
  },
};

/** The arrow keys move the rating, as with any radios: Down to the next star, Up to the one before. */
export const ArrowsMoveTheRating: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "3 stars" })).toHaveFocus();
    /* Down moves to the next radio in every browser and direction; browsers differ on
       whether left and right swap in right to left, so the story doesn't rely on them. */
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(4);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(2);
  },
};

/** With `clearable`, choosing the chosen star clears the rating; without it, nothing changes. */
export const ChoosingAgainClears: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Rating {...args} label="Clearable" clearable />
      <Rating {...args} label="Kept" onValueChange={undefined} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const clearable = within(canvas.getByRole("group", { name: "Clearable" }));
    await userEvent.click(clearable.getByRole("radio", { name: "3 stars" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(0);
    await expect(
      clearable.getByRole("radio", { name: "3 stars" }),
    ).not.toBeChecked();
    const kept = within(canvas.getByRole("group", { name: "Kept" }));
    await userEvent.click(kept.getByRole("radio", { name: "3 stars" }));
    await expect(kept.getByRole("radio", { name: "3 stars" })).toBeChecked();
  },
};

/** Read-only, the stars are one picture named by the value, with no radios to change. */
export const ReadOnlyIsAPicture: Story = {
  args: { label: "Average rating", readOnly: true, defaultValue: 4.5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("img", { name: "4.5 out of 5 stars" }),
    ).toBeInTheDocument();
    await expect(canvas.queryByRole("radio")).toBeNull();
  },
};

/** The chosen rating submits under `name` from its radio. */
export const SubmitsTheRating: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("rating")));
        }}
      >
        <Rating {...args} name="rating" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "4 stars" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^4$/,
    );
  },
};

/** In right to left the first star sits rightmost, and a half star fills from the right. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { readOnly: true, defaultValue: 0.5 },
  play: async ({ canvasElement }) => {
    const stars = canvasElement.querySelectorAll('[data-slot="rating-star"]');
    const first = stars[0]?.getBoundingClientRect();
    const second = stars[1]?.getBoundingClientRect();
    await expect(first?.left ?? 0).toBeGreaterThan(second?.left ?? 0);
    const half = stars[0]?.querySelector("span")?.getBoundingClientRect();
    await expect(
      Math.abs((half?.right ?? 0) - (first?.right ?? 0)),
    ).toBeLessThan(1);
  },
};
