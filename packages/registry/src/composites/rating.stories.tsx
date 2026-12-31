import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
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

/** Read-only, the stars are one picture named by the value, with no radios to change. */
export const NamesReadOnlyStarsAsOnePicture: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: "Average rating", readOnly: true, defaultValue: 4.5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("img", { name: "4.5 out of 5 stars" }),
    ).toBeInTheDocument();
    await expect(canvas.queryByRole("radio")).toBeNull();
  },
};

/** Each star is a radio named by its count in a group named by the label, and a click chooses it. */
export const ActionsPressingAStarRates: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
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

/** The arrow keys move the rating, as with any radios: Down to the next star, Up to the one before. */
export const KeyboardMovesTheRating: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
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

/** The chosen rating submits under `name` from its radio. */
export const FormsSendTheRating: Story = {
  tags: ["behavior", "!autodocs"],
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

/** In right to left the first star sits rightmost, and a half star fills from the right. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
