import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CHECKBOX_LABEL_PLACEMENTS, Checkbox } from "@/ui/base/checkbox";
import { BRAND_TONES, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Checkbox",
  component: Checkbox,
  args: {
    label: "Email me when a palette is published",
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label beside the box. Leave it out and pass `aria-label` for a box on its own",
    },
    description: {
      control: "text",
      description:
        "A hint under the label, read with the checkbox by screen readers",
    },
    tone: {
      control: "select",
      options: [...BRAND_TONES],
      description: "The color of the ticked box, set through `accent-color`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The box and the text size together",
    },
    indeterminate: {
      control: "boolean",
      description:
        "Shows the mixed state, for a Select all box when only some items are ticked",
    },
    disabled: {
      control: "boolean",
      description: "Dims the checkbox and takes it out of the Tab order",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; marks the checkbox invalid",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...CHECKBOX_LABEL_PLACEMENTS],
      description: "The side of the box the label sits on",
    },
    readOnly: {
      control: "boolean",
      description:
        "Keeps the checkbox focusable and readable but stops the reader changing it",
    },
    uncheckedValue: {
      control: "text",
      description:
        "The value a form submits under `name` while the box is clear",
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

const checkboxRef = createRef<HTMLInputElement>();

/** The label is tied to the box, so the words are part of the target. */
export const Default: Story = {};

/** Each tone a ticked box can take. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {BRAND_TONES.map((tone) => (
        <Checkbox
          {...args}
          key={tone}
          tone={tone}
          label={tone}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/** Box and label scale together, so a column of options stays aligned. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Checkbox
          {...args}
          key={size}
          size={size}
          label={size}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/**
 * A description explains the consequence of ticking it. It joins the accessible
 * description, never the name.
 */
export const WithDescription: Story = {
  args: {
    label: "Notify me about new workshops",
    description: "We only send one digest per week, and no marketing.",
  },
};

/** The label before the box, as in a settings row. */
export const LabelAtStart: Story = {
  args: { labelPlacement: "start" },
};

/** A box on its own with no visible label, named through `aria-label` instead. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Select row" },
};

/**
 * The parent of a partly-selected set: neither on nor off, and it reports that rather
 * than guessing.
 */
export const Indeterminate: Story = {
  args: { label: "Select all", indeterminate: true },
};

/**
 * Required on the control, which is what assistive tech reports; the asterisk on the
 * label is only the visual echo. A single checkbox is the terms-and-conditions case.
 */
export const Required: Story = {
  args: { label: "I accept the terms", required: true },
};

/** An error under the label, for a box the reader has to tick before going on. */
export const WithError: Story = {
  args: {
    label: "I accept the terms",
    required: true,
    error: "Tick the box to accept the terms.",
  },
};

/** A setting the reader can see but not change, such as one their plan doesn't allow. */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultChecked: true },
};

/** Locked by something outside this form, with its current value still readable. */
export const Disabled: Story = {
  args: {
    label: "Locked by the registry owner",
    disabled: true,
    defaultChecked: true,
  },
};

/** `className` styles the checkbox, here with a gradient behind it once it's ticked. */
export const CustomClasses: Story = {
  args: {
    defaultChecked: true,
    className:
      "w-fit rounded-lg px-3 py-2 [&_input]:accent-violet-500 has-checked:bg-linear-to-r has-checked:from-violet-500/20 has-checked:to-fuchsia-500/20",
  },
};

/** Without a visible label the description isn't shown, so the box doesn't point at one. */
export const NamesLeaveOutAMissingDescription: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: undefined,
    description: "Ignored without a visible label.",
    "aria-label": "Standalone",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Standalone" });
    await expect(box).not.toHaveAttribute("aria-describedby");
  },
};

/** The error reaches the checkbox as its description and marks it invalid, without a live alert. */
export const NamesTheError: Story = {
  tags: ["behavior", "!autodocs"],
  args: WithError.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox");
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(box).toHaveAccessibleDescription(
      "Tick the box to accept the terms.",
    );
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/** The box is named by its label alone, and the helper line is its description. */
export const NamesTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", {
      name: "Notify me about new workshops",
    });
    /* The helper line is announced with the control, not just visually near it. */
    await expect(box).toHaveAccessibleDescription(
      "We only send one digest per week, and no marketing.",
    );
  },
};

/** With no label on screen, `aria-label` names the box. */
export const NamesTheBoxWithoutALabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "Select row" }),
    ).toBeVisible();
  },
};

/** Pressing the label's words ticks the box and tells the app once. */
export const ActionsLabelTicksTheBox: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Clicking the LABEL toggles the box, which proves the pairing is real. */
    const box = canvas.getByRole("checkbox", {
      name: "Email me when a palette is published",
    });
    await userEvent.click(
      canvas.getByText("Email me when a palette is published"),
    );
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/** Space toggles, because it is a real checkbox and not a styled div. */
export const KeyboardTicks: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox");
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
  },
};

/** A ref reaches the input, and the checkbox's own ref still sets indeterminate. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
  args: { indeterminate: true },
  render: (args) => <Checkbox {...args} ref={checkboxRef} />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole<HTMLInputElement>("checkbox");
    await expect(checkboxRef.current).toBe(box);
    await expect(box.indeterminate).toBe(true);
  },
};

/** The focus ring takes the place of the error outline, so a keyboard user still sees where they are. */
export const FocusShowsWhileInError: Story = {
  tags: ["behavior", "!autodocs"],
  args: WithError.args,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox");
    const resting = getComputedStyle(box).outlineColor;
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await expect(getComputedStyle(box).outlineStyle).toBe("solid");
    /* Forced colors draws both outlines in system colors. */
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(getComputedStyle(box).outlineColor).not.toBe(resting);
    }
  },
};

/**
 * A read-only checkbox stays focusable and keeps its state when clicked or pressed with
 * Space, and screen readers hear it's read-only.
 */
export const StatesReadOnlyKeepsItsState: Story = {
  tags: ["behavior", "!autodocs"],
  args: { readOnly: true, defaultChecked: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox");
    await expect(box).toHaveAttribute("aria-readonly", "true");
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await userEvent.click(canvas.getByText(String(args.label)));
    await expect(box).toBeChecked();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** The native checkbox is set to indeterminate, which is what screen readers report as mixed. */
export const StatesIndeterminateReachesTheBox: Story = {
  ...Indeterminate,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Select all" });
    await expect(box).toHaveProperty("indeterminate", true);
  },
};

/** `disabled` lands on the native checkbox, so the browser and screen readers both know. */
export const StatesDisabledReachesTheBox: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox")).toBeDisabled();
  },
};

/**
 * With `uncheckedValue`, a form submits that value while the box is clear and the box's own
 * value once it's ticked, never both.
 */
export const FormsSendAnUncheckedValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form aria-label="Newsletter">
      <Checkbox {...args} name="digest" value="weekly" uncheckedValue="never" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector("form");
    if (!form) throw new Error("No form rendered.");
    await expect(new FormData(form).getAll("digest")).toEqual(["never"]);
    await userEvent.click(within(canvasElement).getByRole("checkbox"));
    await expect(new FormData(form).getAll("digest")).toEqual(["weekly"]);
  },
};

/** A form reset puts the box back to where it started, and what it sends goes with it. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Checkbox
        {...args}
        name="choice"
        value="yes"
        uncheckedValue="no"
        defaultChecked
      />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const box = canvas.getByRole("checkbox");
    await userEvent.click(box);
    await expect(sent()).toEqual(["no"]);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["yes"]));
    await waitFor(() => expect(box).toBeChecked());
  },
};

/** `required` lands on the checkbox itself, so the browser and screen readers both know. */
export const FormsRequireTheBox: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: /I accept the terms/ }),
    ).toBeRequired();
  },
};

/**
 * A box with no visible label is smaller than 24px at the compact sizes, so a label
 * around it grows the hit area: a press just outside the box still ticks it.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Select the indigo bolt" },
  /* Padded, so every point around the box is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <Checkbox {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox");
    const rect = box.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square and outside the drawn box. */
    for (const [x, y] of [
      [centerX + 11.5, centerY],
      [centerX, centerY + 11.5],
    ] as const) {
      const hit = document.elementFromPoint(x, y);
      await expect(hit).toBeInstanceOf(HTMLLabelElement);
      await expect((hit as HTMLLabelElement).control).toBe(box);
    }
    await userEvent.click(document.elementFromPoint(centerX + 11.5, centerY)!);
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/** In right to left the box sits right of its label and description. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { description: "One message a week, never more." },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox").getBoundingClientRect();
    const label = canvas
      .getByText("Email me when a palette is published")
      .getBoundingClientRect();
    const description = canvas
      .getByText("One message a week, never more.")
      .getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(label.right);
    await expect(Math.round(label.right)).toBe(Math.round(description.right));
  },
};
