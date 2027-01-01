import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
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
    label: { control: "text", description: "The card's title" },
    description: { control: "text", description: "A line under the title" },
    icon: { control: false, description: "An icon at the card's start" },
    type: {
      control: "inline-radio",
      options: [...CHOICE_CARD_TYPES],
      description: "A checkbox, or a radio in a set",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The card's padding, text and box",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The card's corners",
    },
    checked: {
      control: "boolean",
      description: "Whether the card is chosen, to control it",
    },
    defaultChecked: {
      control: "boolean",
      description: "Whether the card starts chosen",
    },
    disabled: { control: "boolean", description: "Turns the card off" },
    onChange: { control: false, description: "The native change event" },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "24rem" }}>{Story()}</div>],
} satisfies Meta<typeof ChoiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One card to tick, with its label. */
export const Default: Story = {};

/** Each size sets the padding, the box and the text together. */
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

/** A click anywhere on the card ticks its box, named by the title and described by the line under it. */
export const ActionsTheWholeCardChooses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithDescription.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Gift wrap the cloth" });
    await expect(box).toHaveAccessibleDescription(
      "Folded in kraft paper with a printed tag",
    );
    await expect(box).not.toBeChecked();
    await userEvent.click(
      canvas.getByText("Folded in kraft paper with a printed tag"),
    );
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

/** In a radio set, the arrow keys move the choice between cards, and the chosen value submits. */
export const KeyboardMovesAcrossARadioSet: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "0.75rem", justifyItems: "stretch" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("delivery")));
        }}
      >
        <fieldset style={{ display: "grid", gap: "0.75rem" }}>
          <legend>Delivery</legend>
          {DELIVERY.map((option) => (
            <ChoiceCard
              key={option.value}
              {...args}
              type="radio"
              name="delivery"
              value={option.value}
              label={option.label}
              description={option.description}
              defaultChecked={option.value === "pickup"}
            />
          ))}
        </fieldset>
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("radio", { name: "Pick up at the stall" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("radio", { name: "Rider delivery" }),
    ).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^rider$/,
    );
  },
};

/** A chosen card's border takes your theme's main color, and an unchosen one keeps the plain border. */
export const StatesChosenCardTakesTheMainColor: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <ChoiceCard {...args} label="Chosen" defaultChecked />
      <ChoiceCard {...args} label="Not chosen" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = (name: string) =>
      canvas.getByRole("checkbox", { name }).closest("label") as HTMLElement;
    const chosen = getComputedStyle(card("Chosen")).borderTopColor;
    const plain = getComputedStyle(card("Not chosen")).borderTopColor;
    /* Forced colors paints both borders in system colors; the box still shows the state. */
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(chosen).not.toBe(plain);
    }
    await expect(
      canvas.getByRole("checkbox", { name: "Chosen" }),
    ).toBeChecked();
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

/** In right to left the icon sits at the right and the box at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { icon: <Truck /> },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox");
    const icon = canvasElement.querySelector('[data-slot="choice-card-icon"]');
    await expect(icon?.getBoundingClientRect().left ?? 0).toBeGreaterThan(
      box.getBoundingClientRect().left,
    );
  },
};
