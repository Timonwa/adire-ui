import { createRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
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
    description: {
      control: "text",
      description:
        "A hint under the field, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the hint; sets `aria-invalid` and the danger border",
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

/** A search box: type, and the clear button appears. */
export const Default: Story = {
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
    ).not.toBeInTheDocument();
    await userEvent.type(field, "jazz");
    await expect(field).toHaveValue("jazz");
    await expect(args.onChange).toHaveBeenCalled();
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  },
};

/** With text already in it, the clear button is offered. */
export const WithValue: Story = {
  render: (args) => <ControlledSearch {...args} initialValue="Indigo Wax" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toHaveValue("Indigo Wax");
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  },
};

/**
 * Results on their way: the field says so, and the clear button shows a spinner and
 * waits, still focusable but refusing a press.
 */
export const Loading: Story = {
  args: { loading: true },
  render: (args) => <ControlledSearch {...args} initialValue="jazz" />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox");
    await expect(field).toHaveAttribute("aria-busy", "true");
    const clear = canvas.getByRole("button", { name: "Clear search" });
    await expect(clear).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(clear);
    await expect(field).toHaveValue("jazz");
    await expect(args.onClear).not.toHaveBeenCalled();
  },
};

/** Guidance under the field, reaching it as its description. */
export const WithDescription: Story = {
  args: { description: "Search by palette name, author or swatch." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("searchbox", { name: "Search" }),
    ).toHaveAccessibleDescription("Search by palette name, author or swatch.");
  },
};

/** The message reaches the field as its description, and the field is marked invalid. */
export const WithError: Story = {
  args: { error: "Enter at least two characters." },
  render: (args) => <ControlledSearch {...args} initialValue="j" />,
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

/** Skipped by Tab, with the value still readable. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => <ControlledSearch {...args} initialValue="Locked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toBeDisabled();
  },
};

/** Every height on the ladder. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <ControlledSearch
          {...args}
          key={size}
          size={size}
          label={`Size ${size}`}
        />
      ))}
    </div>
  ),
};

/** Bare field for a toolbar: no visible label, named through aria-label. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Find" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox", { name: "Find" })).toBeVisible();
  },
};

/** Named by aria-label alone, it still shows its error and is marked invalid. */
export const ErrorWithoutAVisibleLabel: Story = {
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

/** Tab reaches the field, typing lands in it, Tab again reaches the clear button. */
export const ClearsByKeyboard: Story = {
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

const searchRef = createRef<HTMLInputElement>();

/** A ref reaches the field, and clearing still puts focus back in it. */
export const RefReachesTheField: Story = {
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

/** Uncontrolled, the clear button still appears with text and empties the field. */
export const ClearsWhenUncontrolled: Story = {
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

/** Escape empties a field with text; on an empty field it does nothing. */
export const EscapeClears: Story = {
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
export const EnterSubmits: Story = {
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
    const icon = canvasElement.querySelector(
      '[data-slot="search-input-icon"]',
    )!;
    const clear = canvas.getByRole("button", { name: "Clear search" });
    await expect(icon.getBoundingClientRect().left).toBeGreaterThan(middle);
    await expect(clear.getBoundingClientRect().right).toBeLessThan(middle);
    for (const svg of canvasElement.querySelectorAll("svg")) {
      await expect(getComputedStyle(svg).transform).toBe("none");
    }
  },
};
