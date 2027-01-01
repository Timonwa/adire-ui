import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  RADIO_GROUP_ORIENTATIONS,
  RADIO_LABEL_PLACEMENTS,
  Radio,
  RadioGroup,
} from "@/ui/base/radio";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Radio",
  component: RadioGroup,
  args: {
    label: "Workshop session",
  },
  argTypes: {
    label: {
      control: "text",
      description: "The question the radios answer, rendered as the `<legend>`",
    },
    tone: {
      control: "select",
      options: [...BRAND_TONES],
      description:
        "The color of the selected dot, set through `accent-color`, for every radio",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The radios and the text size together, for every radio",
    },
    orientation: {
      control: "select",
      options: [...RADIO_GROUP_ORIENTATIONS],
      description: "Lays the radios out in a column, or in a row that wraps",
    },
    defaultValue: {
      control: "text",
      description:
        "The radio selected at first, when you don't control the selection",
    },
    readOnly: {
      control: "boolean",
      description:
        "Keeps the radios focusable and readable but stops the reader changing the selection",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...RADIO_LABEL_PLACEMENTS],
      description: "The side of each radio its label sits on",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; marks the group invalid",
    },
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" />
      <Radio value="afternoon" label="Afternoon" />
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledDemo() {
  const [plan, setPlan] = useState("morning");
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <RadioGroup label="Workshop session" value={plan} onValueChange={setPlan}>
        <Radio value="morning" label="Morning" />
        <Radio value="afternoon" label="Afternoon" />
      </RadioGroup>
      <output>Selected: {plan}</output>
    </div>
  );
}

/** A named group, so a screen reader announces the question before the options. */
export const Default: Story = {};

/** Each tone a chosen option can take. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {BRAND_TONES.map((tone) => (
        <RadioGroup {...args} key={tone} tone={tone} label={tone}>
          <Radio value="a" label="Selected" defaultChecked />
          <Radio value="b" label="Unselected" />
        </RadioGroup>
      ))}
    </div>
  ),
};

/** Each size sets the dots and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <RadioGroup {...args} key={size} size={size} label={size}>
          <Radio value="a" label="Option" defaultChecked />
        </RadioGroup>
      ))}
    </div>
  ),
};

/** `defaultValue` on the group chooses the first answer. */
export const Preselected: Story = {
  args: { defaultValue: "afternoon" },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" />
      <Radio value="afternoon" label="Afternoon" />
    </RadioGroup>
  ),
};

/** For two or three short options that read as one line, such as sizes or a billing cycle. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", label: "Size" },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="s" label="S" />
      <Radio value="m" label="M" defaultChecked />
      <Radio value="l" label="L" />
    </RadioGroup>
  ),
};

/** Labels before their radios, as in a settings list. */
export const LabelAtStart: Story = {
  args: { labelPlacement: "start" },
};

/** A second line under an option's label. */
export const WithOptionDescriptions: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <Radio
        value="morning"
        label="Morning"
        description="One indigo dip, home by noon."
      />
      <Radio
        value="afternoon"
        label="Afternoon"
        description="Two indigo dips instead of one."
      />
    </RadioGroup>
  ),
};

/** The group is marked required, with the asterisk on its question. */
export const Required: Story = {
  args: { required: true },
};

/** A description and an error for the whole group, read as a screen reader enters it. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Each session dyes one length of cloth.",
    error: "Choose a session to book your place.",
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" />
      <Radio value="afternoon" label="Afternoon" />
    </RadioGroup>
  ),
};

/** A booking the reader can see but not change. */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "morning" },
};

/** Turning the group off turns off every option. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on a Radio, here for a violet circle and a gradient behind the one that's chosen. */
export const CustomClasses: Story = {
  render: (args) => {
    const violetRadio =
      "rounded-lg px-3 py-2 has-checked:bg-linear-to-r has-checked:from-violet-500/20 has-checked:to-fuchsia-500/20 [&_input]:accent-violet-500";
    return (
      <RadioGroup {...args} defaultValue="morning">
        <Radio value="morning" label="Morning" className={violetRadio} />
        <Radio value="afternoon" label="Afternoon" className={violetRadio} />
      </RadioGroup>
    );
  },
};

/** A screen reader hears the second line as the option's description. */
export const NamesReadAnOptionsDescription: Story = {
  ...WithOptionDescriptions,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("radio", { name: "Afternoon" }),
    ).toHaveAccessibleDescription("Two indigo dips instead of one.");
  },
};

/** The app keeps the answer, with `value` and `onValueChange` on the group. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ControlledDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Afternoon"));
    await expect(canvas.getByText("Selected: afternoon")).toBeVisible();
  },
};

/** Clicking an option's label picks it and leaves the others unpicked. The options sit in a group named by its question. */
export const ActionsLabelPicksAnOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Fieldset semantics — the group is named, the options are radios in it. */
    await expect(
      canvas.getByRole("group", { name: "Workshop session" }),
    ).toBeVisible();
    const afternoon = canvas.getByRole("radio", { name: "Afternoon" });
    await userEvent.click(canvas.getByText("Afternoon"));
    await expect(afternoon).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "Morning" }),
    ).not.toBeChecked();
  },
};

/**
 * One tab stop for the whole group, then arrows move and select within it: the
 * platform's radio behavior, which a group of styled divs would have to reinvent.
 */
export const KeyboardMovesWithinTheGroup: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" defaultChecked />
      <Radio value="afternoon" label="Afternoon" />
    </RadioGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Morning" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const afternoon = canvas.getByRole("radio", { name: "Afternoon" });
    await expect(afternoon).toHaveFocus();
    await expect(afternoon).toBeChecked();
  },
};

/**
 * A read-only group keeps its selection when another radio is clicked, stays focusable,
 * and takes the radiogroup role with `aria-readonly`.
 */
export const StatesReadOnlyKeepsTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { readOnly: true, defaultValue: "morning" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Workshop session" });
    await expect(group).toHaveAttribute("aria-readonly", "true");
    const [morning, afternoon] = canvas.getAllByRole("radio");
    await userEvent.click(afternoon!);
    await expect(morning).toBeChecked();
    await expect(afternoon).not.toBeChecked();
  },
};

/**
 * A disabled group dims each radio's label, not only the inputs the fieldset disables, so
 * the options look as unavailable as they are.
 */
export const StatesDisabledDimsTheLabels: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText("Morning");
    const row = label.closest('[data-slot="radio"]');
    await expect(Number(getComputedStyle(row ?? label).opacity)).toBeLessThan(
      1,
    );
  },
};

/** An error marks the group invalid, is read after the group's description and outlines every circle. It isn't a live region, so it's never read twice. */
export const StatesErrorMarksTheGroup: Story = {
  ...WithDescriptionAndError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Workshop session" });
    await expect(group).toHaveAccessibleDescription(
      "Each session dyes one length of cloth. Choose a session to book your place.",
    );
    await expect(group).toHaveAttribute("aria-invalid", "true");
    /* A field error is described, not live: a live region can be read twice, and the
       app announces errors on submit by moving focus. */
    await expect(canvas.queryByRole("alert")).toBeNull();
    /* Every circle takes the error outline, not only the message. */
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(getComputedStyle(radio).outlineStyle).toBe("solid");
    }
  },
};

/** Turning the group off disables every radio in it. */
export const StatesDisabledTurnsOffEveryOption: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeDisabled();
    }
  },
};

/** Marking the group required makes every radio in it required. */
export const FormsMarkEveryOptionRequired: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeRequired();
    }
  },
};

/** A form reset leaves the choice alone when the app controls it, so the group still shows what the app holds. */
export const FormsResetKeepsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [dye, setDye] = useState("indigo");
    return (
      <form
        aria-label="Order"
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
      >
        <RadioGroup {...args} name="dye" value={dye} onValueChange={setDye}>
          <Radio value="indigo" label="Indigo" />
          <Radio value="kola" label="Kola nut" />
        </RadioGroup>
        <button type="reset">Start over</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const onReset = fn();
    form.addEventListener("reset", onReset);
    const choice = canvas.getByRole("radio", { name: "Kola nut" });
    await userEvent.click(choice);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await expect(onReset).toHaveBeenCalledOnce();
    await waitFor(() => expect(choice).toBeChecked());
    await expect(new FormData(form).get("dye")).toBe("kola");
  },
};

/**
 * A radio with no visible label is smaller than 24px at the compact sizes, so a label
 * around it grows the hit area: a press just outside the dot still selects it.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
  /* Padded, so every point around the dot is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <RadioGroup {...args} orientation="horizontal">
        <Radio value="indigo" aria-label="Indigo" />
        <Radio value="kola" aria-label="Kola nut brown" />
      </RadioGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dot = within(canvasElement).getByRole("radio", { name: "Indigo" });
    const rect = dot.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square and outside the drawn dot. */
    for (const [x, y] of [
      [centerX - 11.5, centerY],
      [centerX, centerY + 11.5],
    ] as const) {
      const hit = document.elementFromPoint(x, y);
      await expect(hit).toBeInstanceOf(HTMLLabelElement);
      await expect((hit as HTMLLabelElement).control).toBe(dot);
    }
    await userEvent.click(document.elementFromPoint(centerX - 11.5, centerY)!);
    await expect(dot).toBeChecked();
  },
};

/** In right to left each dot sits right of its label, and the first option is rightmost. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { orientation: "horizontal" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const rect = (element: Element) => element.getBoundingClientRect();
    const morning = rect(canvas.getByRole("radio", { name: "Morning" }));
    const afternoon = rect(canvas.getByRole("radio", { name: "Afternoon" }));
    await expect(morning.left).toBeGreaterThanOrEqual(
      rect(canvas.getByText("Morning")).right,
    );
    await expect(morning.left).toBeGreaterThan(afternoon.right);
  },
};
