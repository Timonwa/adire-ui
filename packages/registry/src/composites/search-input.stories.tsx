import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SearchInput,
  type SearchInputProps,
} from "@/ui/composites/search-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

/* An app that holds the text itself; clearing reaches it through onChange. */
function ControlledSearch({ onChange, ...rest }: SearchInputProps) {
  const [value, setValue] = useState("");
  return (
    <SearchInput
      {...rest}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        onChange?.(event);
      }}
    />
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
        "The field's height, padding, and text size, on the same steps as Input",
    },
    loading: {
      control: "boolean",
      description:
        "Marks the field busy and shows a spinner, inside the clear button when there is one",
    },
    onClear: {
      control: false,
      description:
        "Called after the reader clears the field, with the clear button or Escape",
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
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <SearchInput {...args} />
    </div>
  ),
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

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
export const Default: Story = {};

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

/** Each size sets the height, the text, and the icons together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <SearchInput {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** With text already in it, the clear button is offered. */
export const WithValue: Story = {
  args: { defaultValue: "Indigo Wax" },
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
  args: { defaultValue: "j", error: "Enter at least two characters." },
};

/** While results are on their way, the field says it's busy and the clear button shows a spinner. */
export const Loading: Story = {
  args: { defaultValue: "oniko", loading: true },
};

/** Skipped by Tab, with the value still readable. */
export const Disabled: Story = {
  args: { defaultValue: "Locked", disabled: true },
};

/** `className` styles the field, here with a gradient pill. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-2 border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** Uncontrolled, the clear button still appears with text and empties the field. */
export const ActionsClearWithoutYourState: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Tab reaches the field, typing lands in it, Tab again reaches the clear button. */
export const KeyboardReachesTheClearButton: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <ControlledSearch {...args} />,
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

/**
 * Loading starting while the clear button has focus keeps focus on it: the button stays
 * and shows the spinner, rather than unmounting and dropping focus to the page. Pressing
 * it while it loads leaves the text alone.
 */
export const FocusStaysWhenLoadingStarts: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <SearchesOnLeave />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("indigo");
    await userEvent.tab();
    const field = canvas.getByRole("searchbox");
    await expect(field).toHaveAttribute("aria-busy", "true");
    const clear = canvas.getByRole("button", { name: "Clear search" });
    await expect(clear).toHaveFocus();
    /* `onClear` would empty the text, so the text staying also shows it wasn't called. */
    await userEvent.click(clear);
    await expect(field).toHaveValue("indigo");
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
