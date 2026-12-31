import { createRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SearchInput,
  type SearchInputProps,
} from "@/ui/composites/search-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

/* Most stories hold the text, as an app filtering a list would; clearing reaches it through onChange. */
function ControlledSearch(props: SearchInputProps & { initialValue?: string }) {
  const { initialValue = "", onChange, ...rest } = props;
  const [value, setValue] = useState(initialValue);
  return (
    <div style={{ width: "20rem" }}>
      <SearchInput
        {...rest}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onChange?.(event);
        }}
      />
    </div>
  );
}

/* How many times an `fn()` spy in args has been called so far. */
const callCount = (spy: unknown) =>
  (spy as { mock: { calls: unknown[] } }).mock.calls.length;

const meta = {
  title: "Composites/Forms/SearchInput",
  component: SearchInput,
  args: {
    label: "Search",
    onChange: fn(),
    onClear: fn(),
    onSubmit: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the field; leave it out only with `aria-label`",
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
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The field's height, padding and text size, on the same steps as Input",
    },
    loading: {
      control: "boolean",
      description:
        "Marks the field busy and shows a spinner, inside the clear button when there is one",
    },
    onClear: {
      control: false,
      description:
        "Called after the field is cleared, by the clear button or by Escape",
    },
    onSubmit: {
      control: false,
      description: "Called with the text when the reader presses Enter",
    },
    clearLabel: {
      control: "text",
      description: "The clear button's accessible name",
    },
    disabled: {
      control: "boolean",
      description: "Disables the field and the clear button together",
    },
    required: {
      control: "boolean",
      description:
        "Sets the native `required` attribute and adds an asterisk to the label",
    },
  },
  render: (args) => <ControlledSearch {...args} />,
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const searchRef = createRef<HTMLInputElement>();

/* Searches when the reader leaves the field, so results start loading as Tab lands
   on the clear button. */
function SearchesOnLeave() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ width: "20rem" }}>
      <SearchInput
        label="Search"
        value={value}
        loading={loading}
        onChange={(event) => setValue(event.target.value)}
        onClear={() => setValue("")}
        onBlur={() => setLoading(true)}
      />
    </div>
  );
}

/** A field to search with. A button to clear it shows once there's text. */
export const Default: Story = {
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <SearchInput {...args} />
    </div>
  ),
};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <SearchInput
          {...args}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the height, the text and the icons together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <ControlledSearch {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** With text already in it, the clear button is offered. */
export const WithValue: Story = {
  render: (args) => <ControlledSearch {...args} initialValue="Indigo Wax" />,
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field. A screen reader hears it after the label. */
export const WithDescription: Story = {
  args: { description: "Search by pattern, dyer or color." },
};

/** Bare field for a toolbar: no visible label, named through aria-label. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Find" },
};

/** The message reaches the field as its description, and the field is marked invalid. */
export const WithError: Story = {
  args: { error: "Enter at least two characters." },
  render: (args) => <ControlledSearch {...args} initialValue="j" />,
};

/** While results are on their way, the field says it's busy and the clear button shows a spinner. */
export const Loading: Story = {
  args: { loading: true },
  render: (args) => <ControlledSearch {...args} initialValue="oniko" />,
};

/** Skipped by Tab, with the value still readable. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => <ControlledSearch {...args} initialValue="Locked" />,
};

/** `className` styles the field, here with a gradient pill. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-2 border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("searchbox");
    await expect(field).toHaveAccessibleName("Search");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** Named by `aria-label` alone, the field still shows its error and is marked invalid. */
export const NamesTheErrorWithoutAVisibleLabel: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: undefined,
    "aria-label": "Find",
    error: "Type at least two letters.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("searchbox", { name: "Find" }),
    ).toHaveAttribute("aria-invalid", "true");
    /* Described, not live: the app moves focus to the field on submit (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("Type at least two letters.")).toBeVisible();
  },
};

/** The description is read with the field. */
export const NamesReadTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("searchbox", { name: "Search" }),
    ).toHaveAccessibleDescription("Search by pattern, dyer or color.");
  },
};

/** The field takes its name from `aria-label`. */
export const NamesItWithoutAVisibleLabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox", { name: "Find" })).toBeVisible();
  },
};

/** Uncontrolled, the clear button still appears with text and empties the field. */
export const ActionsClearWithoutYourState: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <SearchInput {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search" });
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
    await userEvent.type(field, "indigo");
    const changesBefore = callCount(args.onChange);
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(field).toHaveValue("");
    await expect(field).toHaveFocus();
    await expect(args.onClear).toHaveBeenCalledOnce();
    /* onChange hears the empty value too, as if the reader had deleted the text. */
    await expect(args.onChange).toHaveBeenCalledTimes(changesBefore + 1);
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
  },
};

/** Typing tells the app and brings the clear button, which isn't there while the field is empty. */
export const ActionsTypingBringsTheClearButton: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search" });
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
    await userEvent.type(field, "oniko");
    await expect(field).toHaveValue("oniko");
    await expect(args.onChange).toHaveBeenCalled();
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  },
};

/** Tab reaches the field, typing lands in it, Tab again reaches the clear button. */
export const KeyboardReachesTheClearButton: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const field = canvas.getByRole("searchbox");
    await expect(field).toHaveFocus();
    await userEvent.keyboard("afro");
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(field).toHaveValue("");
    await expect(args.onClear).toHaveBeenCalledOnce();
    /* The clear button is gone with the text, so focus goes back to the field. */
    await expect(field).toHaveFocus();
  },
};

/** Escape empties a field with text; on an empty field it does nothing. */
export const KeyboardEscapeClears: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search" });
    await userEvent.click(field);
    await userEvent.keyboard("{Escape}");
    await expect(args.onClear).not.toHaveBeenCalled();
    await userEvent.type(field, "kola");
    await userEvent.keyboard("{Escape}");
    await expect(field).toHaveValue("");
    await expect(args.onClear).toHaveBeenCalledOnce();
  },
};

/** Enter hands the text to `onSubmit`, such as to run the search. */
export const KeyboardEnterSearches: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search" });
    await userEvent.type(field, "raffia");
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("raffia");
  },
};

/** A ref reaches the field, and clearing still puts focus back in it. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <ControlledSearch {...args} ref={searchRef} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox");
    await expect(searchRef.current).toBe(field);
    await userEvent.type(field, "afro");
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(field).toHaveFocus();
  },
};

/**
 * Loading starting while the clear button has focus keeps focus on it: the button stays
 * and shows the spinner, rather than unmounting and dropping focus to the page.
 */
export const FocusStaysWhenLoadingStarts: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SearchesOnLeave />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("indigo");
    await userEvent.tab();
    await expect(canvas.getByRole("searchbox")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toHaveFocus();
  },
};

/** An error that appears leaves the field alone, so its focus stays, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Indigo" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <SearchInput
        {...args}
        error={error}
        onFocus={() => setError("Check this one.")}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Indigo");
    await userEvent.tab();
    await waitFor(() =>
      expect(within(canvasElement).getByLabelText("Indigo")).toBeInvalid(),
    );
    await expect(field).toHaveFocus();
    await userEvent.type(field, "indigo");
    await expect(field).toHaveValue("indigo");
  },
};

/** A field that starts with text shows the clear button. */
export const StatesTextShowsTheClearButton: Story = {
  ...WithValue,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toHaveValue("Indigo Wax");
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  },
};

/** The field is marked invalid and the message shows, without being announced as an alert. */
export const StatesErrorMarksTheField: Story = {
  ...WithError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    /* Described, not live: the app moves focus to the field on submit (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(
      canvas.getByText("Enter at least two characters."),
    ).toBeVisible();
  },
};

/** While it loads, the field is busy and pressing the clear button leaves the text alone. */
export const StatesLoadingKeepsTheText: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox");
    await expect(field).toHaveAttribute("aria-busy", "true");
    const clear = canvas.getByRole("button", { name: "Clear search" });
    await expect(clear).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(clear);
    await expect(field).toHaveValue("oniko");
    await expect(args.onClear).not.toHaveBeenCalled();
  },
};

/** The field is disabled. */
export const StatesDisabledCoversTheField: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toBeDisabled();
  },
};

/** A form reset empties the text, and the clear button goes with it. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <SearchInput {...args} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search" });
    await userEvent.type(field, "indigo");
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: "Clear search" })).toBeNull(),
    );
    await waitFor(() => expect(field).toHaveValue(""));
  },
};

/** At every size, the text starts after the icon. */
export const LayoutTextStartsAfterTheIcon: Story = {
  ...Sizes,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const isRtl = document.documentElement.dir === "rtl";
    const icons = canvasElement.querySelectorAll('[data-slot="input-start"]');
    await expect(icons).toHaveLength(SIZES.length);
    for (const [index, field] of canvas.getAllByRole("searchbox").entries()) {
      const box = field.getBoundingClientRect();
      const icon = icons[index]?.getBoundingClientRect();
      const iconEnd = isRtl
        ? box.right - (icon?.left ?? 0)
        : (icon?.right ?? Infinity) - box.left;
      /* The text starts after the icon, never under it. */
      await expect(
        parseFloat(getComputedStyle(field).paddingInlineStart),
      ).toBeGreaterThan(iconEnd);
    }
  },
};

/**
 * In right to left the magnifier sits at the field's right end and the clear button at
 * its left, and neither icon flips.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => <ControlledSearch {...args} initialValue="Indigo Wax" />,
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox").getBoundingClientRect();
    const middle = field.left + field.width / 2;
    const icon = canvasElement.querySelector('[data-slot="input-start"]')!;
    const clear = canvas.getByRole("button", { name: "Clear search" });
    await expect(icon.getBoundingClientRect().left).toBeGreaterThan(middle);
    await expect(clear.getBoundingClientRect().right).toBeLessThan(middle);
    for (const svg of canvasElement.querySelectorAll("svg")) {
      await expect(getComputedStyle(svg).transform).toBe("none");
    }
  },
};
