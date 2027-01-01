import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useActionState, useState, type ReactNode } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Label } from "@/ui/base/label";
import { NativeSelect } from "@/ui/base/native-select";
import { Select, type SelectOption } from "@/ui/composites/select";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const DYES: SelectOption[] = [
  { value: "indigo", label: "Indigo" },
  { value: "camwood", label: "Camwood" },
  { value: "kola", label: "Kola nut" },
  { value: "turmeric", label: "Turmeric" },
];

/* Lucide paths, inlined — the package is never a dependency. Sized in em so an icon
   tracks the option's text at every size step. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ width: "1.1em", height: "1.1em" }}
    >
      {children}
    </svg>
  );
}

const meta = {
  title: "Composites/Forms/Select",
  component: Select,
  args: {
    options: DYES,
    label: "Dye",
    onValueChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    options: {
      control: false,
      description:
        "The options in the list, in order, with option groups listed under their headings",
    },
    value: {
      control: false,
      description:
        "The chosen value, to control the field; pair it with `onValueChange`",
    },
    defaultValue: {
      control: "text",
      description:
        "The value chosen at first without `value`, and what a form reset returns to",
    },
    onValueChange: {
      control: false,
      description:
        "Called with an option's `value` when the reader chooses a different one, and with `defaultValue` after a form reset",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; sets `aria-invalid` and the danger border",
    },
    required: {
      control: "boolean",
      description:
        "Requires a choice before the form submits, and shows an asterisk after the label",
    },
    loading: {
      control: "boolean",
      description:
        "Options still arriving: a spinner replaces the chevron, and the field stays focusable but won't open",
    },
    label: {
      control: "text",
      description:
        "The visible label above the field; pass `aria-label` instead for a field without one",
    },
    placeholder: {
      control: "text",
      description: "The text the field shows while nothing is chosen",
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
        "The field's height, padding and text size together, on Input's steps",
    },
    maxHeight: {
      control: "text",
      description:
        "The tallest the list may get, as a CSS length; longer lists scroll",
    },
    disabled: {
      control: "boolean",
      description: "Takes the field out of the Tab order and the form's values",
    },
    open: {
      control: false,
      description: "Whether the list is open, to control it",
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the list starts open",
    },
    onOpenChange: {
      control: false,
      description: "Called when the list opens or closes",
    },
    clearable: {
      control: "boolean",
      description: "Shows a button that clears the choice",
    },
    clearLabel: {
      control: "text",
      description: "The clear button's accessible name",
    },
    readOnly: {
      control: "boolean",
      description: "Shows the choice but won't open or change",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

const selectRef = createRef<HTMLButtonElement>();

const onBatchSubmit = fn();

/* Relative luminance of a computed color, read back through a canvas so any color
   syntax the theme uses (oklch, color-mix) arrives as sRGB. */
function luminance(color: string) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(one: string, two: string) {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

const MANY_PATTERNS: SelectOption[] = Array.from(
  { length: 24 },
  (_, index) => ({
    value: `pattern-${index + 1}`,
    label: `Pattern ${index + 1}`,
  }),
);

/** A field that opens a list to choose from, drawn in your theme. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <Select {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so fields and buttons at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <Select {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** `defaultValue` chooses the first answer. */
export const Preselected: Story = {
  args: { defaultValue: "indigo" },
};

/** `placeholder` shows until something is chosen. */
export const WithPlaceholder: Story = {
  args: { placeholder: "Choose a dye…" },
};

/** `clearable` adds a button that empties the field, for a choice the reader can leave out. */
export const Clearable: Story = {
  args: { ...Preselected.args, clearable: true },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field. A screen reader hears it after the label. */
export const WithDescription: Story = {
  args: { description: "The dye the cloth goes into first." },
};

/** `aria-label` names the field where the text around it already says what it is. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Rows per page" },
};

/** Options under headings. */
export const WithGroups: Story = {
  args: {
    label: "Cloth",
    defaultValue: "eleko",
    options: [
      {
        label: "Starch resist",
        options: [
          { value: "eleko", label: "Eleko" },
          { value: "stencil", label: "Stenciled eleko" },
        ],
      },
      {
        label: "Tied and stitched",
        options: [
          { value: "oniko", label: "Oniko" },
          { value: "alabere", label: "Alabere" },
        ],
      },
    ],
  },
};

/** An icon and a second line for each option, where the label alone says too little. */
export const WithIconsAndDescriptions: Story = {
  args: {
    label: "Who sees the pattern",
    defaultValue: "market",
    options: [
      {
        value: "private",
        label: "Only me",
        description: "Kept in your workshop",
        icon: (
          <Icon>
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </Icon>
        ),
      },
      {
        value: "market",
        label: "The market",
        description: "Every dyer in the cooperative",
        icon: (
          <Icon>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          </Icon>
        ),
      },
      {
        value: "public",
        label: "Anyone",
        description: "Anyone with the link",
        icon: (
          <Icon>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
            <path d="M2 12h20" />
          </Icon>
        ),
      },
    ],
  },
};

/** `maxHeight` stops a long list at that height, and it scrolls from there. */
export const CappedHeight: Story = {
  args: {
    maxHeight: "10rem",
    defaultValue: "bolt-1",
    options: Array.from({ length: 20 }, (_, index) => ({
      value: `bolt-${index + 1}`,
      label: `Bolt ${index + 1}`,
    })),
  },
};

/** A star marks the field for the eye, and a screen reader says it's required. */
export const Required: Story = {
  args: { required: true },
};

/** An error marks the field invalid and reads after the description. */
export const WithError: Story = {
  args: {
    error: "Choose the dye before you start the batch.",
  },
};

/** While the options are on their way, the field says it's busy and doesn't open. */
export const Loading: Story = {
  args: { loading: true },
};

/** The choice can be read but not changed. */
export const ReadOnly: Story = {
  args: { ...Preselected.args, readOnly: true },
};

/** An option that can't be chosen now stays in the list, so the reader knows it exists. */
export const WithADisabledOption: Story = {
  args: {
    options: [
      ...DYES.slice(0, 2),
      { value: "kola", label: "Kola nut", disabled: true },
    ],
    onValueChange: fn(),
  },
};

/** Not openable, with the current choice still readable. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the field, here as a gradient pill. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-violet-500 px-5 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    await expect(field).toHaveAccessibleName("Dye");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** The label names the field, which is announced as closed. */
export const NamesTheField: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** The description is read with the field. */
export const NamesReadTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Dye" }),
    ).toHaveAccessibleDescription("The dye the cloth goes into first.");
  },
};

/** The field takes its name from `aria-label`. */
export const NamesItWithoutAVisibleLabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(
        canvas.getByRole("combobox", { name: "Rows per page" }),
      ).toBeVisible(),
    );
  },
};

/** A Label placed on its own names the field through its `id`, and the list with it. */
export const NamesItByASeparateLabel: Story = {
  tags: ["behavior", "!autodocs"],
  render: ({ options }) => (
    <>
      <Label htmlFor="first-dye">First dye</Label>
      <Select id="first-dye" options={options} defaultOpen />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "First dye" }),
    ).toBeVisible();
    const list = await canvas.findByRole("listbox", { name: "First dye" });
    /* Longer than the default second: WebKit on a slow runner takes a while over the list's fade-in. */
    await waitFor(() => expect(list).toBeVisible(), { timeout: 3000 });
  },
};

/** In the open list, a heading names the group of options under it. */
export const NamesEachGroupByItsHeading: Story = {
  ...WithGroups,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Cloth" }));
    const group = canvas.getByRole("group", { name: "Tied and stitched" });
    /* Longer than the default second: WebKit on a slow runner takes a while over the list's fade-in. */
    await waitFor(
      () =>
        expect(
          within(group).getByRole("option", { name: "Alabere" }),
        ).toBeVisible(),
      { timeout: 3000 },
    );
  },
};

/** The field is announced as required. */
export const NamesItAsRequired: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Dye" })).toHaveAttribute(
      "aria-required",
      "true",
    );
  },
};

/** The app keeps the choice, with `value` and `onValueChange`. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [value, setValue] = useState("camwood");
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Select
          {...args}
          defaultValue={undefined}
          value={value}
          onValueChange={setValue}
        />
        <p className="text-muted text-sm">{`Dyeing in ${value}`}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Dye" }));
    await userEvent.click(canvas.getByRole("option", { name: "Turmeric" }));
    await waitFor(() =>
      expect(canvas.getByText("Dyeing in turmeric")).toBeVisible(),
    );
  },
};

/** Choosing an option tells the app, shows it in the field and closes the list. */
export const ActionsChoosingReportsAndCloses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onValueChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(field);
    await userEvent.click(canvas.getByRole("option", { name: "Kola nut" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("kola");
    await expect(field).toHaveTextContent("Kola nut");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/**
 * Safari doesn't focus a button on click, so the field may never blur. A press outside
 * still closes the list; a press inside it doesn't.
 */
export const ActionsPressingOutsideCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Select {...args} />
      <p className="text-muted text-sm">Dyed cloth dries in the shade.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    /* A click with no focus, as Safari delivers it. */
    fireEvent.click(field);
    await expect(field).not.toHaveFocus();
    await expect(field).toHaveAttribute("aria-expanded", "true");
    const list = canvas.getByRole("listbox");
    fireEvent.pointerDown(canvas.getByRole("option", { name: "Camwood" }));
    await expect(field).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(canvas.getByText("Dyed cloth dries in the shade."));
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(list).not.toBeVisible());
  },
};

/** Pressing the label focuses the field and leaves the list closed, as on a native select. */
export const ActionsPressingTheLabelFocuses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Dye"));
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveFocus();
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** The list's open state can be controlled, and every open and close is reported. */
export const ActionsYourAppCanOpenIt: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <Select
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange?.(next);
            setOpen(next);
          }}
        />
        <button type="button" onClick={() => setOpen(true)}>
          Show the dyes
        </button>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Show the dyes" }),
    );
    await expect(field).toHaveAttribute("aria-expanded", "true");
    field.focus();
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/**
 * The field keeps the caller's own handlers: an `onClick` or `onKeyDown` passed in
 * runs beside the ones that open, move and close the list, not instead of them.
 */
export const ActionsFieldKeepsYourHandlers: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onClick: fn(), onKeyDown: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(field);
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onKeyDown).toHaveBeenCalled();
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      expect.stringMatching(/-1$/),
    );
  },
};

/** The clear button empties the field and tells the app. It then goes away and focus lands on the field. */
export const ActionsClearEmptiesTheField: Story = {
  ...Clearable,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(field).toHaveFocus();
    /* Nothing left to clear, so the button goes. */
    await expect(
      canvas.queryByRole("button", { name: "Clear selection" }),
    ).toBeNull();
  },
};

/**
 * The select-only combobox pattern: focus never leaves the field, which points at the
 * active option through `aria-activedescendant`.
 */
export const KeyboardOpensAndMoves: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    /* Opens on the chosen option, not at the top of the list. */
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Indigo" }).id,
    );

    await userEvent.keyboard("{ArrowDown}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Camwood" }).id,
    );
    await expect(field).toHaveFocus();
  },
};

/** Home and End jump to the ends of the list. */
export const KeyboardJumpsToEnds: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}{Home}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Indigo" }).id,
    );
    await userEvent.keyboard("{End}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Turmeric" }).id,
    );
  },
};

/** Home and End open a closed field on its first and last option, as on a native select. */
export const KeyboardHomeAndEndOpenIt: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{End}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Turmeric" }).id,
    );
    await userEvent.keyboard("{Escape}{Home}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Indigo" }).id,
    );
  },
};

/** Enter chooses the active option; so does Space. */
export const KeyboardChooses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(args.onValueChange).toHaveBeenCalledWith("camwood");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** Escape closes without choosing, and focus is still on the field. */
export const KeyboardEscapeCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Tab chooses the active option, then moves on, as the select-only combobox pattern does. */
export const KeyboardTabChoosesAndMovesOn: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <Select {...args} />
      <button type="button">Next field</button>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    field.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("camwood");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(
      canvas.getByRole("button", { name: "Next field" }),
    ).toHaveFocus();
  },
};

/** Alt+Down opens the list; Alt+Up chooses the active option and closes it. */
export const KeyboardAltArrowsOpenAndChoose: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    field.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("camwood");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** Page Down and Page Up jump ten options at a time, stopping at the ends. */
export const KeyboardPageKeysMoveTen: Story = {
  tags: ["behavior", "!autodocs"],
  args: { options: MANY_PATTERNS, defaultValue: "pattern-1" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    field.focus();
    await userEvent.keyboard("{ArrowDown}{PageDown}{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pattern-11");
    await userEvent.keyboard("{ArrowDown}{PageDown}{PageDown}{Enter}");
    /* Stops at the last option rather than running past it. */
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pattern-24");
    await userEvent.keyboard("{ArrowDown}{PageUp}{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("pattern-14");
  },
};

/** Typing in the open list jumps to a label. */
export const KeyboardTypingFindsAnOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("tu");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Turmeric" }).id,
    );
  },
};

/** Typing on the closed field opens the list on the first match, without choosing it. */
export const KeyboardTypingOpensOnTheMatch: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("k");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Kola nut" }).id,
    );
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** `textValue` is what typing matches when an option's label holds more than text. */
export const KeyboardTypingMatchesTextValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    defaultValue: undefined,
    options: [
      {
        value: "abeokuta",
        textValue: "Abeokuta",
        label: (
          <>
            <Icon>
              <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </Icon>{" "}
            Abeokuta market
          </>
        ),
      },
      /* The label starts with other words, so only textValue can match "oj". */
      { value: "oje", textValue: "Oje", label: "The market at Oje" },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Dye" });
    field.focus();
    await userEvent.keyboard("oj");
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("oje");
  },
};

/** A disabled option is stepped over, never landed on. */
export const KeyboardSkipsADisabledOption: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    options: [
      { value: "indigo", label: "Indigo" },
      { value: "camwood", label: "Camwood", disabled: true },
      { value: "kola", label: "Kola nut" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Kola nut" }).id,
    );
  },
};

/** The keyboard keeps the active option in view by scrolling the list itself. */
export const KeyboardKeepsTheActiveOptionInView: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    maxHeight: "10rem",
    defaultValue: "bolt-1",
    options: Array.from({ length: 20 }, (_, index) => ({
      value: `bolt-${index + 1}`,
      label: `Bolt ${index + 1}`,
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Dye" }));
    await userEvent.keyboard("{End}");
    const list = canvas.getByRole("listbox");
    const last = canvas.getByRole("option", { name: "Bolt 20" });
    await waitFor(() =>
      expect(last.offsetTop + last.offsetHeight).toBeLessThanOrEqual(
        list.scrollTop + list.clientHeight + 1,
      ),
    );
  },
};

/** A ref reaches the field, and Escape still hands focus back to it. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <Select {...args} ref={selectRef} />,
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    await expect(selectRef.current).toBe(field);
    field.focus();
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await expect(field).toHaveFocus();
  },
};

/**
 * The active option is the keyboard's only focus indicator, so besides the tint it
 * takes an inset ring at 3:1 against the list (1.4.11, 2.4.7), and only it does.
 */
export const FocusRingsTheActiveOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    field.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    const active = canvas.getByRole("option", { name: "Camwood" });
    const resting = canvas.getByRole("option", { name: "Kola nut" });
    await expect(field).toHaveAttribute("aria-activedescendant", active.id);
    await expect(getComputedStyle(active).outlineStyle).toBe("solid");
    await expect(getComputedStyle(active).outlineWidth).toBe("2px");
    await expect(getComputedStyle(resting).outlineStyle).toBe("none");
    /* Forced colors paints the ring Highlight on Canvas; the style checks above hold there. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const ratio = contrast(
      getComputedStyle(active).outlineColor,
      getComputedStyle(canvas.getByRole("listbox")).backgroundColor,
    );
    await expect(ratio).toBeGreaterThanOrEqual(3);
  },
};

/** An error that appears leaves the field alone, so its focus stays, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Indigo" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <Select
        {...args}
        error={error}
        onFocus={() => setError("Check this one.")}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    await userEvent.tab();
    await waitFor(() =>
      expect(within(canvasElement).getByRole("combobox")).toBeInvalid(),
    );
    await expect(field).toHaveFocus();
  },
};

/** The chosen option has a tick and is marked for a screen reader, so color isn't the only sign. */
export const StatesChosenOptionIsTicked: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "kola" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    const option = canvas.getByRole("option", { name: "Kola nut" });
    await expect(option).toHaveAttribute("aria-selected", "true");
  },
};

/** `error={true}` marks the field invalid with no empty message to point at. */
export const StatesErrorWithoutAMessage: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(
      canvasElement.querySelector('[data-slot="select-error"]'),
    ).toBeNull();
  },
};

/** A disabled field with no label still dims, through the forms layer, so it reads as off. */
export const StatesDisabledWithoutALabelDims: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Dye", disabled: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Dye" });
    await expect(Number(getComputedStyle(field).opacity)).toBeLessThan(1);
  },
};

/** The field is marked invalid and the message is read with it. */
export const StatesErrorMarksTheField: Story = {
  ...WithError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(
      "Choose the dye before you start the batch.",
    );
  },
};

/** While it loads, the field is busy and a press doesn't open it. The label keeps its full contrast. */
export const StatesLoadingStaysClosed: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveAttribute("aria-busy", "true");
    /* Loading isn't disabled, so the label keeps full contrast (1.4.3). */
    await expect(
      getComputedStyle(
        canvas.getByText("Dye").closest("span:not([data-slot])")!,
      ).opacity,
    ).toBe("1");
    await userEvent.click(field);
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** The field is announced as read-only, and neither a press nor an arrow key opens it. */
export const StatesReadOnlyStaysClosed: Story = {
  ...ReadOnly,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await expect(field).toHaveAttribute("aria-readonly", "true");
    await userEvent.click(field);
    await expect(field).toHaveAttribute("aria-expanded", "false");
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/** The option is announced as disabled, and pressing it changes nothing. */
export const StatesDisabledOptionCantBeChosen: Story = {
  ...WithADisabledOption,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    const disabled = canvas.getByRole("option", { name: "Kola nut" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabled);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Given a `name`, the chosen value is submitted with the form, and follows each choice. */
export const FormsSendTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
  render: (args) => (
    <form aria-label="Batch">
      <Select {...args} name="dye" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole("form") as HTMLFormElement;
    await expect(new FormData(form).get("dye")).toBe("indigo");
    await userEvent.click(canvas.getByRole("combobox", { name: "Dye" }));
    await userEvent.click(canvas.getByRole("option", { name: "Camwood" }));
    await expect(new FormData(form).get("dye")).toBe("camwood");
  },
};

/** A value the browser fills in is taken as a choice, and shows in the field. */
export const FormsTakeAnAutofilledValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: FormsSendTheChoice.render,
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Dye" });
    fireEvent.change(canvasElement.querySelector("select")!, {
      target: { value: "kola" },
    });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("kola");
    await expect(field).toHaveTextContent("Kola nut");
  },
};

/** A disabled field submits nothing, as a disabled native field doesn't. */
export const FormsSendNothingWhileDisabled: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true },
  render: (args) => (
    <form aria-label="Batch">
      <Select {...args} name="dye" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("dye")).toBeNull();
  },
};

/**
 * `required` stops the submit while nothing is chosen, shows the browser's message as
 * the field's error and focuses the field; once a dye is chosen the form submits.
 */
export const FormsRequiredStopsTheSubmit: Story = {
  tags: ["behavior", "!autodocs"],
  args: { required: true, defaultValue: undefined },
  beforeEach: () => {
    onBatchSubmit.mockClear();
  },
  render: (args) => (
    <form
      aria-label="Batch"
      onSubmit={(event) => {
        event.preventDefault();
        onBatchSubmit();
      }}
    >
      <Select {...args} name="dye" />
      <button type="submit">Start the batch</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    const submit = canvas.getByRole("button", { name: "Start the batch" });
    await userEvent.click(submit);
    await expect(onBatchSubmit).not.toHaveBeenCalled();
    await expect(field).toHaveFocus();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    /* Described, not live: focus lands on the field, which reads the message (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(field).toHaveAccessibleDescription(/.+/);

    await userEvent.click(field);
    await userEvent.click(canvas.getByRole("option", { name: "Indigo" }));
    await expect(field).not.toHaveAttribute("aria-invalid");
    await userEvent.click(submit);
    await expect(onBatchSubmit).toHaveBeenCalledOnce();
  },
};

/**
 * A form reset puts the field back to its `defaultValue`, as a native select does, and
 * reports that change through `onValueChange`, so whatever follows the field follows.
 */
export const FormsResetToTheDefault: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Preselected.args },
  render: (args) => (
    <form aria-label="Batch">
      <Select {...args} name="dye" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(field);
    await userEvent.click(canvas.getByRole("option", { name: "Turmeric" }));
    await expect(field).toHaveTextContent("Turmeric");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("turmeric");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(field).toHaveTextContent("Indigo"));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      args.defaultValue,
    );
  },
};

/** A reset back to nothing chosen reports `""`, so a controlled owner follows. */
export const FormsResetToNothingIsReported: Story = {
  tags: ["behavior", "!autodocs"],
  args: { placeholder: "Choose a dye…" },
  render: (args) => (
    <form aria-label="Batch">
      <Select {...args} name="dye" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(field);
    await userEvent.click(canvas.getByRole("option", { name: "Kola nut" }));
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(field).toHaveTextContent("Choose a dye…"));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
  },
};

/**
 * React resets a form once its `action` is done. With the sent choice passed back as
 * `defaultValue`, the field still shows that choice and sends it again.
 */
export const FormsResetKeepsTheSentChoice: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, send] = useActionState(
      (_: string, data: FormData) => String(data.get("dye")),
      "",
    );
    return (
      <form aria-label="Batch" action={send}>
        <Select {...args} name="dye" defaultValue={sent} />
        <button type="submit">Start the batch</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const field = canvas.getByRole("combobox", { name: "Dye" });
    const onReset = fn();
    form.addEventListener("reset", onReset);
    await userEvent.click(field);
    await userEvent.click(canvas.getByRole("option", { name: "Kola nut" }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Start the batch" }),
    );
    await waitFor(() => expect(onReset).toHaveBeenCalledOnce());
    await waitFor(() => expect(new FormData(form).get("dye")).toBe("kola"));
    await expect(field).toHaveTextContent("Kola nut");
  },
};

/** The list opens under the field and is at least as wide as it. */
export const LayoutListIsAsWideAsTheField: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ width: "28rem" }}>
      <Select {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    await userEvent.click(field);
    const list = canvas.getByRole("listbox");
    await waitFor(() => {
      const [fieldBox, listBox] = [
        field.getBoundingClientRect(),
        list.getBoundingClientRect(),
      ];
      expect(listBox.width).toBeGreaterThanOrEqual(fieldBox.width - 1);
      expect(listBox.top).toBeGreaterThan(fieldBox.bottom - 1);
    });
  },
};

/**
 * Beside a NativeSelect at the same size: same height, border, surface, label and
 * chevron, so the two can sit in one form row.
 */
export const LayoutMatchesTheNativeSelect: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "1rem" }}>
      <Select {...args} label="Select" />
      <NativeSelect label="NativeSelect" size={args.size}>
        <option>Indigo</option>
        <option>Camwood</option>
      </NativeSelect>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [custom, native] = [
      canvas.getByRole("combobox", { name: "Select" }),
      canvas.getByRole("combobox", { name: "NativeSelect" }),
    ];
    await expect(custom.getBoundingClientRect().height).toBeCloseTo(
      native.getBoundingClientRect().height,
      0,
    );
    await expect(getComputedStyle(custom).borderTopColor).toBe(
      getComputedStyle(native).borderTopColor,
    );
    await expect(getComputedStyle(custom).backgroundColor).toBe(
      getComputedStyle(native).backgroundColor,
    );
  },
};

/** Every option is at least 24px tall at the smallest step, at any density (2.5.8). */
export const LayoutOptionsAreAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
  args: { size: "xs" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    /* Waited on: the list scales in as it opens, which shrinks every box for a moment. */
    await waitFor(() => {
      const heights = canvas
        .getAllByRole("option")
        .map((option) => option.getBoundingClientRect().height);
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(24);
    });
  },
};

/** In the open list, an option shows its second line. */
export const LayoutShowsEachOptionsDescription: Story = {
  ...WithIconsAndDescriptions,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Who sees the pattern" }),
    );
    /* The list fades in from opacity 0, which a slow browser may still be painting
       after the default second; the description is checked inside the open list. */
    const list = await canvas.findByRole("listbox");
    await waitFor(
      () =>
        expect(
          within(list).getByText("Every dyer in the cooperative"),
        ).toBeVisible(),
      { timeout: 3000 },
    );
  },
};

/** A long list stops at the height you set and scrolls. */
export const LayoutLongListScrolls: Story = {
  ...CappedHeight,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Dye" }));
    const list = canvas.getByRole("listbox");
    /* Capped, and scrollable rather than clipped. */
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(161);
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
  },
};

/**
 * In right to left the value starts at the right and the chevron sits at the left, and
 * the list's right edge meets the field's.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  /* Clear of the window's edge, so the list's alignment shows rather than the 8px clamp. */
  render: (args) => (
    <div style={{ width: "20rem", paddingInline: "1rem" }}>
      <Select {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Dye" });
    const box = field.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    const value = field.querySelector('[data-slot="select-value"]')!;
    const chevron = field.querySelector('[data-slot="select-icon"]')!;
    await expect(value.getBoundingClientRect().left).toBeGreaterThan(middle);
    await expect(chevron.getBoundingClientRect().right).toBeLessThan(middle);
    await userEvent.click(field);
    const list = canvas.getByRole("listbox");
    await waitFor(() =>
      expect(list.getBoundingClientRect().right).toBeCloseTo(box.right, 0),
    );
  },
};
