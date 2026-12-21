import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Select } from "@/ui/base/select";
import { Dropdown, type DropdownItem } from "@/ui/components/dropdown";
import { SIZES } from "@/lib/utils/scales";

const SORTS: DropdownItem[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "installs", label: "Most installs" },
  { value: "author", label: "Author A–Z" },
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
  title: "Components/Forms/Dropdown",
  component: Dropdown,
  args: {
    items: SORTS,
    label: "Sort by",
    value: "newest",
    size: "md",
    align: "start",
    onValueChange: fn(),
  },
  argTypes: {
    items: { control: false },
    value: {
      control: false,
      description: "Selected value; unset shows the placeholder",
    },
    onValueChange: { control: false },
    label: {
      control: "text",
      description: "Visible label, or pass aria-label instead",
    },
    placeholder: { control: "text" },
    size: {
      control: "select",
      options: [...SIZES],
    },
    align: { control: "inline-radio", options: ["start", "end"] },
    maxHeight: { control: "text" },
    matchTriggerWidth: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A select-only combobox for anything outside a form: focus stays on the trigger while
 * the options move.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Sort by" });
    await expect(trigger).toHaveTextContent("Newest first");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** Nothing selected yet: the placeholder stands in, and reads as muted. */
export const Placeholder: Story = {
  args: { value: undefined, placeholder: "Choose a sort…" },
};

/** Selecting reports the value and closes — the component stores nothing. */
export const Choosing: Story = {
  render: function Render(args) {
    const [value, setValue] = useState("newest");
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Dropdown
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            args.onValueChange(next);
          }}
        />
        <p className="text-muted text-sm">{`Sorting by ${value}`}</p>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    await userEvent.click(
      canvas.getByRole("option", { name: "Most installs" }),
    );
    await expect(args.onValueChange).toHaveBeenCalledWith("installs");
    await waitFor(() =>
      expect(canvas.getByText("Sorting by installs")).toBeVisible(),
    );
  },
};

/** The selected option is ticked and marked `aria-selected`, not colour alone. */
export const SelectedIsMarked: Story = {
  args: { value: "installs" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    const option = canvas.getByRole("option", { name: "Most installs" });
    await expect(option).toHaveAttribute("aria-selected", "true");
  },
};

/**
 * Descriptions and icons ride along when a label alone is too thin. Shown open: both
 * live inside the options, so a closed trigger shows neither.
 */
export const WithIconsAndDescriptions: Story = {
  args: {
    label: "Visibility",
    value: "team",
    items: [
      {
        value: "private",
        label: "Private",
        description: "Only you",
        icon: (
          <Icon>
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </Icon>
        ),
      },
      {
        value: "team",
        label: "Team",
        description: "Everyone in the registry",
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
        label: "Public",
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Visibility" }));
    await waitFor(() =>
      expect(canvas.getByText("Everyone in the registry")).toBeVisible(),
    );
  },
};

/** A disabled option is announced as disabled and refuses selection. */
export const WithDisabledOption: Story = {
  args: {
    items: [
      ...SORTS.slice(0, 2),
      { value: "installs", label: "Most installs", disabled: true },
    ],
    onValueChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox"));
    const disabled = canvas.getByRole("option", { name: "Most installs" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabled);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Named by `aria-label` where the surrounding text already says what it is. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Rows per page" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(
        canvas.getByRole("combobox", { name: "Rows per page" }),
      ).toBeVisible(),
    );
  },
};

/**
 * Matched to the trigger's width, for a dropdown standing in for a form field. Shown
 * open against a deliberately wide trigger: the panel is otherwise only as wide as its
 * longest option, so the two are indistinguishable when the trigger is narrow.
 */
export const MatchingTriggerWidth: Story = {
  args: { matchTriggerWidth: true },
  render: (args) => (
    <div style={{ width: "28rem" }}>
      <Dropdown
        {...args}
        label="An extended label to demonstrate width matching"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* By role alone: this story sets its own label to show a trigger wider than the
		   panel's content, which is the only case where the two differ. */
    const trigger = canvas.getByRole("combobox");
    await userEvent.click(trigger);
    const panel = canvas.getByRole("listbox");
    /* The size middleware writes minWidth on its own frame, so this waits for the
		   value the component sets rather than racing the first paint. */
    await waitFor(() => expect(panel.style.minWidth).not.toBe(""));
    await expect(Number.parseFloat(panel.style.minWidth)).toBeCloseTo(
      trigger.getBoundingClientRect().width,
      0,
    );
  },
};

/**
 * The panel's end edge meets the trigger's — for a control sitting at the end of a bar,
 * where a start-aligned panel would hang off the edge. Shown open, and pushed to the end
 * of the row: against a trigger at the start of the canvas the two alignments look alike.
 */
export const AlignedToTheEnd: Story = {
  args: { align: "end" },
  render: (args) => (
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <Dropdown {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Sort by" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    /* The panel's end edge lands on the trigger's, rather than its start edge. */
    const panel = canvas.getByRole("listbox");
    const [panelBox, triggerBox] = [
      panel.getBoundingClientRect(),
      trigger.getBoundingClientRect(),
    ];
    /* Within the 8px the shift middleware keeps between the panel and the viewport
		   edge — the trigger here sits flush against it, which is when that kicks in. */
    await expect(Math.abs(panelBox.right - triggerBox.right)).toBeLessThan(10);
  },
};

/** Every size step, so a dropdown can sit beside any field it is paired with. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <Dropdown {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/**
 * The panel's scroll cap. A long list stops at this height and scrolls inside itself,
 * rather than running past the bottom of the window.
 */
export const CappedHeight: Story = {
  args: {
    maxHeight: "10rem",
    value: "row-1",
    items: Array.from({ length: 20 }, (_, index) => ({
      value: `row-${index + 1}`,
      label: `Option ${index + 1}`,
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Sort by" }));
    const panel = canvas.getByRole("listbox");
    /* Capped, and scrollable rather than clipped. */
    await expect(panel.getBoundingClientRect().height).toBeLessThanOrEqual(161);
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
  },
};

/** Not openable, with the current choice still readable. */
export const Disabled: Story = {
  args: { disabled: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The select-only combobox pattern: focus never leaves the trigger, which points at
 * the active option through `aria-activedescendant`. Nothing has to move focus into
 * the panel, so nothing has to put it back.
 */
export const KeyboardOpensAndMoves: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    /* Opens on the selected option, not at the top of the list. */
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Newest first" }).id,
    );

    await userEvent.keyboard("{ArrowDown}");
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Oldest first" }).id,
    );
    /* Focus stayed put the whole time. */
    await expect(trigger).toHaveFocus();
  },
};

/** Home and End jump to the ends of the list. */
export const KeyboardJumpsToEnds: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();
    /* Home first, End last: the story is left on screen in the state it finishes in,
		   so ending on Home would show the first option highlighted under a name that
		   promises the last one. */
    await userEvent.keyboard("{ArrowDown}{Home}");
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Newest first" }).id,
    );
    await userEvent.keyboard("{End}");
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Author A–Z" }).id,
    );
  },
};

/** Enter chooses the active option; so does Space. */
export const KeyboardChooses: Story = {
  args: { onValueChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(args.onValueChange).toHaveBeenCalledWith("oldest");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** Escape closes without choosing, and focus is still on the trigger. */
export const KeyboardEscapeCloses: Story = {
  args: { onValueChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Typing jumps to a label, the way a native select does. */
export const KeyboardTypeaheadJumps: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("au");
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Author A–Z" }).id,
    );
  },
};

/** A disabled option is stepped over, never landed on. */
export const KeyboardSkipsDisabled: Story = {
  args: {
    items: [
      { value: "newest", label: "Newest first" },
      { value: "oldest", label: "Oldest first", disabled: true },
      { value: "installs", label: "Most installs" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "Most installs" }).id,
    );
  },
};

/**
 * Beside a native Select at the same size: same height, same border, same surface,
 * same label treatment, same chevron — so the two can sit in one form row.
 */
export const MatchesTheNativeSelect: Story = {
  render: (args) => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "1rem" }}>
      <Dropdown {...args} label="Custom dropdown" />
      <Select label="Native select" size={args.size}>
        <option>Newest first</option>
        <option>Oldest first</option>
      </Select>
    </div>
  ),
};

/**
 * The trigger keeps the caller's own handlers: an `onClick` or `onKeyDown` passed in
 * runs beside the ones that open, move and close the panel, not instead of them.
 */
export const TriggerKeepsCallerHandlers: Story = {
  args: { onClick: fn(), onKeyDown: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Sort by" });
    await userEvent.click(trigger);
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onKeyDown).toHaveBeenCalled();
    await expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      expect.stringMatching(/-1$/),
    );
  },
};

/** The keyboard keeps the active option in view by scrolling the panel itself. */
export const KeyboardKeepsTheActiveOptionInView: Story = {
  args: {
    maxHeight: "10rem",
    value: "row-1",
    items: Array.from({ length: 20 }, (_, index) => ({
      value: `row-${index + 1}`,
      label: `Option ${index + 1}`,
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Sort by" }));
    await userEvent.keyboard("{End}");
    const panel = canvas.getByRole("listbox");
    const last = canvas.getByRole("option", { name: "Option 20" });
    await waitFor(() =>
      expect(last.offsetTop + last.offsetHeight).toBeLessThanOrEqual(
        panel.scrollTop + panel.clientHeight + 1,
      ),
    );
  },
};

const dropdownRef = createRef<HTMLButtonElement>();

/** A ref reaches the trigger, and Escape still hands focus back to it. */
export const RefReachesTheTrigger: Story = {
  render: (args) => <Dropdown {...args} ref={dropdownRef} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("combobox");
    await expect(dropdownRef.current).toBe(trigger);
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await expect(trigger).toHaveFocus();
  },
};

/** Given a `name`, the selected value is submitted with the form, like a native select. */
export const SubmitsWithAForm: Story = {
  render: (args) => (
    <form aria-label="Sort">
      <Dropdown {...args} name="sort" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("sort")).toBe(
      "newest",
    );
  },
};

/** A disabled dropdown submits nothing, as a disabled native field doesn't. */
export const DisabledSubmitsNothing: Story = {
  args: { disabled: true },
  render: (args) => (
    <form aria-label="Sort">
      <Dropdown {...args} name="sort" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form");
    await expect(new FormData(form as HTMLFormElement).get("sort")).toBeNull();
  },
};
