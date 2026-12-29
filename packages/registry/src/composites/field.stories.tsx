import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Select, type SelectSize } from "@/ui/composites/select";
import { FIELD_ORIENTATIONS, Field } from "@/ui/composites/field";
import { SIZES } from "@/lib/utils/scales";

const ROWS = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
];

/* A control that owns no label of its own — which is what this component is for. */
function RowsSelect(props: {
  id?: string;
  size?: SelectSize;
  disabled?: boolean;
  "aria-describedby"?: string;
}) {
  const [value, setValue] = useState("25");
  return (
    <Select
      {...props}
      aria-label="Rows per page"
      options={ROWS}
      value={value}
      onValueChange={setValue}
    />
  );
}

const meta = {
  title: "Composites/Forms/Field",
  component: Field,
  args: {
    label: "Rows per page",
    size: "md",
    required: false,
    children: <RowsSelect />,
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the control, tied to it through `htmlFor`",
    },
    description: {
      control: "text",
      description:
        "A hint under the control, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the hint; sets `aria-invalid` on the control",
    },
    required: {
      control: "boolean",
      description:
        "Adds an asterisk to the label and sets `aria-required` on the control",
    },
    disabled: {
      control: "boolean",
      description: "Turns the control off and dims the label",
    },
    optionalLabel: {
      control: "text",
      description: "A note beside the label of a field that isn't required",
    },
    orientation: {
      control: "inline-radio",
      options: [...FIELD_ORIENTATIONS],
      description: "Whether the label sits above the control or beside it",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The text size of the label and the lines under the control, not the control's own size",
    },
    children: {
      control: false,
      description:
        "Exactly one control element, which Field gives its id and ARIA attributes",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wraps a control that has no label of its own and wires the two together. */
export const Default: Story = {};

/** Guidance under the control, wired as a description so it never joins the name. */
export const WithDescription: Story = {
  args: { description: "Applies to every list of palettes." },
};

/** The message is announced, and both description and error reach the control together. */
export const WithError: Story = {
  args: { error: "Choose a page size." },
};

/**
 * Marks the label with an asterisk and sets `aria-required` on the control. Set
 * `required` on the control too for the browser's own validation.
 */
export const Required: Story = {
  args: { required: true, description: "We need this to size your pages." },
};

/**
 * A control that already has an id or describedby of its own keeps them: its id stays,
 * and its describedby is read first, then the field's description.
 */
export const RespectsExistingWiring: Story = {
  args: {
    description: "Applies everywhere.",
    children: <RowsSelect id="my-own-id" aria-describedby="rows-note" />,
  },
  render: (args) => (
    <div>
      <p id="rows-note" className="mb-2 text-muted text-sm">
        Counted in bolts of cloth.
      </p>
      <Field {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    await expect(control).toHaveAttribute("id", "my-own-id");
    await expect(control).toHaveAccessibleDescription(
      "Counted in bolts of cloth. Applies everywhere.",
    );
  },
};

/**
 * Both lines show when both are given: the hint states the rule, and that rule is
 * what a reader needs most while fixing the error it broke. `aria-describedby` points
 * at the two of them, in reading order.
 */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Applies to every list of palettes.",
    error: "Choose a page size.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(/Applies to every list of palettes/),
    ).toBeVisible();
    /* Described, not live: the app moves focus to the field on submit (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("Choose a page size.")).toBeVisible();
    const described = canvas
      .getByRole("combobox")
      .getAttribute("aria-describedby");
    await expect(described?.split(" ")).toHaveLength(2);
  },
};

/** Marks a field that isn't required, beside the label and outside its name. */
export const Optional: Story = {
  args: { optionalLabel: "Optional" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Optional")).toBeVisible();
    /* Outside the label, so it never joins the control's name. */
    await expect(
      canvas.getByRole("combobox", { name: "Rows per page" }),
    ).toBeInTheDocument();
  },
};

/** The label beside the control, for a settings page laid out in two columns. */
export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    description: "Applies to every list of palettes.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const label = canvas.getByText("Rows per page", { selector: "label" });
    const control = canvas.getByRole("combobox");
    const isRightToLeft = document.documentElement.dir === "rtl";
    const labelBox = label.getBoundingClientRect();
    const controlBox = control.getBoundingClientRect();
    /* Beside, not above: the control starts past the label's far edge. */
    await expect(
      isRightToLeft
        ? controlBox.right <= labelBox.left
        : controlBox.left >= labelBox.right,
    ).toBe(true);
  },
};

/** Turned off: the control is disabled and the label dims with it. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox")).toBeDisabled();
    await expect(
      canvasElement.querySelector('[data-slot="field"]'),
    ).toHaveAttribute("data-disabled");
  },
};

/**
 * The field's own label and helper text. Pass size to the control as well, because
 * Field does not size what it wraps.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "22rem" }}>
      {SIZES.map((size) => (
        <Field {...args} key={size} size={size} label={`Size ${size}`}>
          <RowsSelect size={size} />
        </Field>
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The label points at the control's real id, so clicking the words focuses the
 * control. A wrapper around the control can't do that.
 */
export const LabelIsTiedToTheControl: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    const label = canvasElement.querySelector("label");
    await expect(label).toHaveAttribute("for", control.id);
  },
};

const PALETTES = [
  { value: "indigo", label: "Indigo" },
  { value: "kola", label: "Kola brown" },
];

/* A plain <form>, no form library: it reads FormData, sets errors, and focuses the
   first invalid field through its ref — the same contract every form library uses. */
function ValidatedForm() {
  const [errors, setErrors] = useState<{ name?: string; palette?: string }>({});
  const [palette, setPalette] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const paletteRef = useRef<HTMLButtonElement>(null);
  return (
    <form
      aria-label="Publish a palette"
      noValidate
      className="flex w-80 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const next = {
          name: String(data.get("name") ?? "").trim()
            ? undefined
            : "Give the palette a name.",
          palette: data.get("palette") ? undefined : "Choose a base palette.",
        };
        setErrors(next);
        if (next.name) nameRef.current?.focus();
        else if (next.palette) paletteRef.current?.focus();
      }}
    >
      <Input
        ref={nameRef}
        name="name"
        label="Palette name"
        error={errors.name}
        onChange={() =>
          setErrors((current) => ({ ...current, name: undefined }))
        }
      />
      <Field label="Base palette" error={errors.palette}>
        <Select
          ref={paletteRef}
          name="palette"
          aria-label="Base palette"
          options={PALETTES}
          value={palette}
          onValueChange={(next) => {
            setPalette(next);
            setErrors((current) => ({ ...current, palette: undefined }));
          }}
        />
      </Field>
      <Button type="submit">Publish</Button>
    </form>
  );
}

/**
 * Submitting shows each error and focuses the first invalid field; fixing a field
 * clears its error. Any form library builds on the same props: name, value, a
 * change callback, ref and error.
 */
export const ValidatedWithAPlainForm: Story = {
  render: () => <ValidatedForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: "Palette name" });

    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("Choose a base palette.")).toBeVisible();
    await expect(name).toHaveFocus();

    await userEvent.type(name, "Adire blue");
    await expect(name).not.toHaveAttribute("aria-invalid");
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    await expect(
      canvas.getByRole("combobox", { name: "Base palette" }),
    ).toHaveFocus();
  },
};

/** `error={true}` marks the control invalid with no empty message to point at. */
export const ErrorWithoutAMessage: Story = {
  args: { error: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    await expect(control).toHaveAttribute("aria-invalid", "true");
    await expect(control).not.toHaveAttribute("aria-describedby");
    await expect(
      canvasElement.querySelector('[data-slot="field-error"]'),
    ).toBeNull();
    await expect(
      canvasElement.querySelector('[data-slot="field"]'),
    ).toHaveAttribute("data-invalid");
  },
};

/** In right to left the label and the description start at the field's right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { description: "Applies to every list of palettes." },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const field = canvasElement.querySelector('[data-slot="field"]')!;
    const right = field.getBoundingClientRect().right;
    for (const slot of ["field-label", "field-description"]) {
      const text = document.createRange();
      text.selectNodeContents(field.querySelector(`[data-slot="${slot}"]`)!);
      await expect(text.getBoundingClientRect().right).toBeCloseTo(right, 0);
    }
  },
};
