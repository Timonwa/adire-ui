import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Dropdown, type DropdownSize } from "@/ui/components/dropdown";
import { Field } from "@/ui/components/field";
import { SIZES } from "@/lib/utils/scales";

const ROWS = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
];

/* A control that owns no label of its own — which is what this component is for. */
function RowsDropdown(props: { id?: string; size?: DropdownSize }) {
  const [value, setValue] = useState("25");
  return (
    <Dropdown
      {...props}
      aria-label="Rows per page"
      items={ROWS}
      value={value}
      onValueChange={setValue}
    />
  );
}

const meta = {
  title: "Components/Forms/Field",
  component: Field,
  args: {
    label: "Rows per page",
    size: "md",
    required: false,
    children: <RowsDropdown />,
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
    size: {
      control: "select",
      options: [...SIZES],
    },
    children: { control: false, description: "Exactly one control" },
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

/** Marks the label; set required on the control too, so assistive tech reports it. */
export const Required: Story = {
  args: { required: true, description: "We need this to size your pages." },
};

/** A control that already has an id or describedby of its own keeps them. */
export const RespectsExistingWiring: Story = {
  args: {
    description: "Applies everywhere.",
    children: <RowsDropdown id="my-own-id" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox")).toHaveAttribute(
      "id",
      "my-own-id",
    );
  },
};

/**
 * The size given to the field is given to the control too — this component sizes
 * only its own label and helper, since `size` on a native input means character
 * width and cannot be set for someone else's component.
 */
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
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Choose a page size.",
    );
    const described = canvas
      .getByRole("combobox")
      .getAttribute("aria-describedby");
    await expect(described?.split(" ")).toHaveLength(2);
  },
};

/**
 * The field's own label and helper text. Pass size to the control as well — Field does
 * not size what it wraps.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "22rem" }}>
      {SIZES.map((size) => (
        <Field {...args} key={size} size={size} label={`Size ${size}`}>
          <RowsDropdown size={size} />
        </Field>
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The label points at the control's real id, so clicking the words focuses the
 * control — which is the whole reason a wrapper cannot do this job.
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
        <Dropdown
          ref={paletteRef}
          name="palette"
          aria-label="Base palette"
          items={PALETTES}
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
