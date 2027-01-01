import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { INPUT_LOADING_PLACEMENTS, Input } from "@/ui/base/input";
import { Label } from "@/ui/base/label";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

const meta = {
  title: "Base/Forms/Input",
  component: Input,
  args: {
    label: "Email",
    onChange: fn(),
  },
  argTypes: {
    endAction: {
      control: false,
      description:
        "A button inside the field at its end, in place of `end`, which can be pressed",
    },
    loading: {
      control: "boolean",
      description:
        "Shows a spinner inside the field while something it depends on loads",
    },
    loadingPlacement: {
      control: "inline-radio",
      options: [...INPUT_LOADING_PLACEMENTS],
      description: "The side of the field the spinner shows on",
    },
    wrapperClassName: {
      control: "text",
      description:
        "Classes for the outer box holding the label, the input and the lines under it",
    },
    label: {
      control: "text",
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it by screen readers",
    },
    error: {
      control: "text",
      description:
        "An error message under the description, which sets `aria-invalid` and the danger border",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The height, padding and text size together, matching Button's heights",
    },
    required: {
      control: "boolean",
      description:
        "Sets the native `required` attribute and shows an asterisk after the label",
    },
    showCount: {
      control: "boolean",
      description:
        "Shows how many characters the field holds, against `maxLength` when set",
    },
    disabled: {
      control: "boolean",
      description: "Dims the field and takes it out of the Tab order",
    },
    type: {
      control: "text",
      description: "The native input type, such as `email` or `number`",
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

const inputRef = createRef<HTMLInputElement>();

/** Label, control and message in one field, wired together, with nothing to connect by hand. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <Input {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/**
 * Each size sets the height and the text together, so an input, a select and a button at
 * one step line up.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <Input {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** An example of what to type. It disappears as the reader types, so it never stands in for the label. */
export const WithPlaceholder: Story = {
  args: { placeholder: "you@example.com" },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field. A screen reader hears it after the label. */
export const WithDescription: Story = {
  args: { description: "We never share your email." },
};

/** An icon, a unit or a suffix inside the field. They swap sides in right to left. */
export const WithStartAndEndContent: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      <Input {...args} label="Email" start={<MailIcon />} />
      <Input
        {...args}
        label="Price"
        type="number"
        placeholder="0.00"
        start={<span>$</span>}
      />
      <Input
        {...args}
        label="Length"
        placeholder="4"
        end={<span>yards</span>}
      />
    </div>
  ),
};

/** A button inside the field at its end, here one that suggests another name. Unlike `end`, it can be pressed. */
export const WithEndAction: Story = {
  render: function Render(args) {
    const suggestions = ["Night market", "Indigo rain", "Harvest moon"];
    const [index, setIndex] = useState(0);
    return (
      <Input
        {...args}
        label="Pattern name"
        value={suggestions[index]}
        readOnly
        endAction={
          <IconButton
            label="Suggest another name"
            size="sm"
            variant="ghost"
            tone="neutral"
            onClick={() => setIndex((index + 1) % suggestions.length)}
          >
            <RefreshIcon />
          </IconButton>
        }
      />
    );
  },
};

/** How many characters are used and how many are allowed, shown before the limit is reached. */
export const WithCount: Story = {
  args: { label: "Pattern name", showCount: true, maxLength: 20 },
};

/** A bare field with no visible label, named through `aria-label`. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Search" },
};

/**
 * Required on the field itself, which is what screen readers report. The asterisk is
 * only for the eye.
 */
export const Required: Story = {
  args: { required: true },
};

/**
 * The message is read with the field, which is marked invalid, so the problem isn't
 * shown by color alone.
 */
export const WithError: Story = {
  args: {
    error: "That email address is already in use.",
    defaultValue: "taken@example.com",
  },
};

/** Both lines at once: the error says what went wrong, and the description still says the rule. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "We never share your email.",
    error: "Enter a valid email address.",
  },
};

/** A spinner at the field's end while the address is checked, as the reader types. */
export const Loading: Story = {
  args: { loading: true, defaultValue: "adeola@example.com" },
};

/** The spinner at the start, in place of an icon there. */
export const LoadingAtStart: Story = {
  args: { loading: true, loadingPlacement: "start", start: <MailIcon /> },
};

/**
 * The value can't be changed, but it's still sent with the form and can be reached by
 * Tab and copied, which a disabled field's can't.
 */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "adeola@example.com" },
};

/** Not editable and skipped by Tab, with the value still readable. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Locked value" },
};

/** `className` styles the field, here with a line under the text in place of the box, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-none border-0 border-b-2 border-violet-500 bg-transparent px-0",
    wrapperClassName: "max-w-xs",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox");
    await expect(field).toHaveAccessibleName("Email");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** The field is named by its label, and its description is read after it. */
export const NamesTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Email" }),
    ).toHaveAccessibleDescription("We never share your email.");
  },
};

/** The text before or after the value is read as the field's description. */
export const NamesTheUnitAndSuffix: Story = {
  ...WithStartAndEndContent,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A prefix or suffix is part of the value, so it's read with the field. */
    await expect(
      canvas.getByRole("spinbutton", { name: "Price" }),
    ).toHaveAccessibleDescription("$");
    await expect(
      canvas.getByRole("textbox", { name: "Length" }),
    ).toHaveAccessibleDescription("yards");
  },
};

/** With no label on screen, `aria-label` names the field. */
export const NamesTheFieldWithoutALabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Search" })).toBeVisible();
  },
};

/** A Label placed on its own names the field through its `id`. */
export const NamesTheFieldByASeparateLabel: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <>
      <Label htmlFor="market-email">Market email</Label>
      <Input id="market-email" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox");
    await expect(field).toHaveAccessibleName("Market email");
  },
};

/** The error is the field's description, and the field is marked invalid. */
export const NamesTheError: Story = {
  ...WithError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Email" });
    /* Invalid state is announced, and the message is the field's description. */
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(
      "That email address is already in use.",
    );
  },
};

/** The description and the error both show, and the field points to both. Neither is a live alert. */
export const NamesTheHintAndTheError: Story = {
  ...WithDescriptionAndError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/never share/)).toBeVisible();
    await expect(
      canvas.getByText("Enter a valid email address."),
    ).toBeVisible();
    /* Described, not live: the app moves focus to the field on submit. */
    await expect(canvas.queryByRole("alert")).toBeNull();
    const described = canvas
      .getByRole("textbox")
      .getAttribute("aria-describedby");
    await expect(described?.split(" ")).toHaveLength(2);
  },
};

/** The label names the field, typed text lands in it and the app hears the change. */
export const ActionsReportTyping: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.type(field, "adeola@lawal.dev");
    await expect(field).toHaveValue("adeola@lawal.dev");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** The button inside the field can be pressed and reached with Tab, and has a name of its own. */
export const ActionsPressTheEndAction: Story = {
  ...WithEndAction,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Pattern name" });
    const button = canvas.getByRole("button", { name: "Suggest another name" });
    await expect(field).not.toHaveAccessibleDescription();
    await expect(field).toHaveValue("Night market");
    await userEvent.click(button);
    await expect(field).toHaveValue("Indigo rain");
    field.focus();
    await userEvent.tab();
    await expect(button).toHaveFocus();
  },
};

/** Reachable by Tab, and typing lands in it. */
export const KeyboardReachesTheField: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const field = canvas.getByRole("textbox");
    await expect(field).toHaveFocus();
    await userEvent.keyboard("typed");
    await expect(field).toHaveValue("typed");
  },
};

/** A ref reaches the input itself, so an app can focus the field after a failed submit. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <Input {...args} ref={inputRef} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(inputRef.current).toBe(canvas.getByRole("textbox"));
  },
};

/** An error that appears leaves the field alone, so its focus and what was typed stay, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Email" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <Input
        {...args}
        error={error}
        onKeyDown={(event) => {
          if (event.key === "Enter") setError("Add the part after the @.");
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Email" });
    await userEvent.type(field, "amaka{Enter}");
    await waitFor(() =>
      expect(within(canvasElement).getByRole("textbox")).toBeInvalid(),
    );
    await expect(field).toHaveFocus();
    await expect(field).toHaveValue("amaka");
  },
};

/** A read-only field can still take focus, which a disabled one can't. */
export const FocusReachesAReadOnlyField: Story = {
  ...ReadOnly,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: /Email/ });
    await expect(field).toHaveAttribute("readonly");
    /* Still focusable, which is what separates it from disabled. */
    field.focus();
    await expect(field).toHaveFocus();
  },
};

/** A controlled value is counted as given, so a reset from outside moves the count too. */
export const StatesCountFollowsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: "Pattern name", showCount: true, maxLength: 20 },
  render: function Render(args) {
    const [name, setName] = useState("Indigo Wax");
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Input
          {...args}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button size="sm" variant="outline" onClick={() => setName("")}>
          Reset
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("10/20")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await expect(canvas.getByText("0/20")).toBeVisible();
  },
};

/** A loading field stays usable: the reader can keep typing, and `aria-busy` says it's busy. */
export const StatesLoadingStaysUsable: Story = {
  tags: ["behavior", "!autodocs"],
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Email" });
    await expect(field).toHaveAttribute("aria-busy", "true");
    await expect(field).not.toBeDisabled();
    await userEvent.type(field, "adeola");
    await expect(field).toHaveValue("adeola");
  },
};

/** The count starts at zero and goes up to match what's typed. */
export const StatesCountFollowsTyping: Story = {
  ...WithCount,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Pattern name" });
    await expect(canvas.getByText("0/20")).toBeVisible();
    await userEvent.type(field, "Ceremony");
    await expect(canvas.getByText("8/20")).toBeVisible();
  },
};

/** `disabled` lands on the native input, which keeps its name. */
export const StatesDisabledReachesTheField: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Email" })).toBeDisabled();
  },
};

/** A form reset puts the text back to where it started, and the count with it. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Input {...args} showCount maxLength={40} defaultValue="amaka" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Email" });
    const count = canvasElement.querySelector('[data-slot="input-count"]');
    await userEvent.type(field, "@dye.ng");
    await expect(count).toHaveTextContent("12");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(count).toHaveTextContent(/^5\D/));
    await waitFor(() => expect(field).toHaveValue("amaka"));
  },
};

/** `required` lands on the input itself, so the browser and screen readers both know. */
export const FormsRequireTheField: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: /Email/ })).toBeRequired();
  },
};

/** The soft field has the outline look's corners, a see-through border on every edge and a different fill. Forced colors draws every border and drops the tint. */
export const LayoutSoftHasNoBorder: Story = {
  ...Variants,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const styleOf = (name: string) =>
      getComputedStyle(canvas.getByLabelText(name));
    const [outline, soft] = [styleOf("outline"), styleOf("soft")];
    /* One color on every edge, so no line is left on any of them. */
    await expect(soft.borderColor).toBe(soft.borderTopColor);
    await expect(soft.borderRadius).toBe(outline.borderRadius);
    /* Forced colors draws every border and drops the tint. */
    if (matchMedia("(forced-colors: active)").matches) return;
    await expect(soft.borderColor).toBe("rgba(0, 0, 0, 0)");
    await expect(outline.borderColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(soft.backgroundColor).not.toBe(outline.backgroundColor);
  },
};

/** In right to left the start adornment sits at the right edge and the end one at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <Input
        {...args}
        label="Shop email"
        placeholder="adeola"
        start={<MailIcon />}
        end={<span>@example.com</span>}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const field = within(canvasElement)
      .getByRole("textbox", { name: "Shop email" })
      .getBoundingClientRect();
    const part = (slot: string) =>
      canvasElement
        .querySelector(`[data-slot="${slot}"]`)!
        .getBoundingClientRect();
    const middle = field.left + field.width / 2;
    await expect(part("input-start").left).toBeGreaterThan(middle);
    await expect(part("input-end").right).toBeLessThan(middle);
  },
};
