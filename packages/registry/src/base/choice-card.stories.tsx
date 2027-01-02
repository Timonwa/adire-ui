import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CHOICE_CARD_TYPES, ChoiceCard } from "@/ui/base/choice-card";
import { Fieldset } from "@/ui/composites/fieldset";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

function Truck() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
    </svg>
  );
}

const DELIVERY = [
  {
    value: "pickup",
    label: "Pick up at the stall",
    description: "Free, from the Oje market",
  },
  {
    value: "rider",
    label: "Rider delivery",
    description: "Same day in Ibadan, ₦2,000",
  },
  { value: "post", label: "Post", description: "Three to five days, ₦4,500" },
];

const meta = {
  title: "Base/Forms/ChoiceCard",
  component: ChoiceCard,
  args: {
    label: "Gift wrap the cloth",
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The card's label, which names the input inside",
    },
    description: {
      control: "text",
      description:
        "A description under the label, read with the input by screen readers",
    },
    icon: {
      control: false,
      description:
        "An icon or a picture at the card's start. An `<svg>` is drawn at `1.25em` whatever `size` is",
    },
    type: {
      control: "inline-radio",
      options: [...CHOICE_CARD_TYPES],
      description:
        "The native input inside: a checkbox, or a radio that shares a `name` with the other cards in its set",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The card's padding, text, and checkbox or radio together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The card's corners. `full` rounds the ends, for a card with one line",
    },
    checked: {
      control: "boolean",
      description: "Whether the card is chosen, to control it",
    },
    defaultChecked: {
      control: "boolean",
      description: "Whether the card starts chosen",
    },
    disabled: {
      control: "boolean",
      description:
        "Fades the card, stops the reader from choosing it, and leaves it out of a form",
    },
    onChange: {
      control: false,
      description: "Called with the input's change event",
    },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "24rem" }}>{Story()}</div>],
} satisfies Meta<typeof ChoiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One card to tick, with its label. */
export const Default: Story = {};

/** Each size sets the padding, the text, and the checkbox together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <ChoiceCard key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <ChoiceCard {...args} key={radius} radius={radius} label={radius} />
      ))}
    </div>
  ),
};

/** A second line under the label. */
export const WithDescription: Story = {
  args: { description: "Folded in kraft paper with a printed tag" },
};

/** A card the reader can't choose. */
export const Disabled: Story = {
  args: { disabled: true, description: "Not available for indigo cloth" },
};

/** A set of radio cards sharing a `name` inside a fieldset, one chosen at first. */
export const RadioSet: Story = {
  render: (args) => (
    <Fieldset legend="Delivery">
      {DELIVERY.map((option) => (
        <ChoiceCard
          key={option.value}
          {...args}
          type="radio"
          name="delivery"
          value={option.value}
          label={option.label}
          description={option.description}
          icon={<Truck />}
          defaultChecked={option.value === "rider"}
        />
      ))}
    </Fieldset>
  ),
};

/** `className` styles the card, here with a stronger frame, for the choice you recommend. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-2 border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-5",
  },
};

/** A form reset leaves the choice alone when the app controls it, so the card still shows what the app holds. */
export const FormsResetKeepsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [chosen, setChosen] = useState(false);
    return (
      <form
        aria-label="Order"
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
      >
        <ChoiceCard
          {...args}
          label="Gift wrap"
          name="wrap"
          checked={chosen}
          onChange={(event) => setChosen(event.target.checked)}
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
    const choice = canvas.getByRole("checkbox", { name: "Gift wrap" });
    await userEvent.click(choice);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await expect(onReset).toHaveBeenCalledOnce();
    await waitFor(() => expect(choice).toBeChecked());
    await expect(new FormData(form).get("wrap")).toBe("on");
  },
};
