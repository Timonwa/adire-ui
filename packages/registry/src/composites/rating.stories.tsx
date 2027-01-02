import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Rating } from "@/ui/composites/rating";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/Rating",
  component: Rating,
  args: {
    label: "Rate the cloth",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "What's rated, read by screen readers even when hidden",
    },
    showLabel: {
      control: "boolean",
      description: "Shows the label above the stars",
    },
    max: { control: "number", description: "How many stars" },
    value: {
      control: false,
      description: "The rating, when you keep it in state",
    },
    defaultValue: {
      control: "number",
      description: "The rating at first, when you don't pass `value`",
    },
    onValueChange: {
      control: false,
      description: "Called with the new rating, or 0 when cleared",
    },
    clearable: {
      control: "boolean",
      description:
        "Lets the reader press the chosen star again to clear the rating",
    },
    readOnly: {
      control: "boolean",
      description:
        "Shows a rating that can't be changed, with its value in words",
    },
    name: { control: "text", description: "The name the rating submits under" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each star's size",
    },
    labels: {
      control: false,
      description: "The words screen readers read for the stars and the value",
    },
    disabled: { control: "boolean", description: "Turns every star off" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Five stars to choose from. */
export const Default: Story = {};

/** Each size of the stars. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Rating key={size} {...args} label={size} showLabel size={size} />
      ))}
    </div>
  ),
};

/** `defaultValue` fills the first stars. */
export const Preselected: Story = {
  args: { defaultValue: 3 },
};

/** The label shown above the stars. */
export const WithLabel: Story = {
  args: { showLabel: true },
};

/** `max` sets how many stars there are. */
export const CustomStarCount: Story = {
  args: { max: 10 },
};

/** `clearable` lets the reader take the rating back by pressing the chosen star again. */
export const Clearable: Story = {
  args: { clearable: true, defaultValue: 3 },
};

/** A review's average, read-only, filled to a fraction and named in words. */
export const ReadOnly: Story = {
  args: { label: "Average rating", readOnly: true, defaultValue: 4.5 },
};

/** Stars the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the filled stars inside it, here for a gradient, which an SVG takes from a `<linearGradient>` on the page. */
export const CustomClasses: Story = {
  args: {
    defaultValue: 4,
    className:
      "[&_svg]:stroke-[url(#star-gradient)] [&_svg[fill=currentColor]]:fill-[url(#star-gradient)]",
  },
  render: (args) => (
    <>
      <svg className="absolute size-0" aria-hidden="true">
        <linearGradient id="star-gradient">
          <stop offset="0" className="[stop-color:var(--color-violet-500)]" />
          <stop offset="1" className="[stop-color:var(--color-fuchsia-500)]" />
        </linearGradient>
      </svg>
      <Rating {...args} />
    </>
  ),
};

/** With `clearable`, choosing the chosen star clears the rating; without it, nothing changes. */
export const ActionsChoosingAgainClears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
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

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Rating {...args} name="choice" defaultValue={2} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const star = (name: string) => canvas.getByRole("radio", { name });
    /* The stars are drawn from the rating, so they have to follow the radios back. */
    const filled = () =>
      canvasElement.querySelectorAll(
        '[data-slot="rating-star"] .text-warning-fill',
      ).length;
    await userEvent.click(star("4 stars"));
    await userEvent.unhover(star("4 stars"));
    await expect(sent()).toEqual(["4"]);
    await expect(star("4 stars")).toBeChecked();
    await expect(filled()).toBe(4);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["2"]));
    await waitFor(() => expect(star("2 stars")).toBeChecked());
    await waitFor(() => expect(filled()).toBe(2));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith(2));
  },
};
