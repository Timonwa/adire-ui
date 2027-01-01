import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentType, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import {
  Combobox,
  type ComboboxBaseProps,
  type ComboboxProps,
} from "@/ui/composites/combobox";
import type { SelectOption, SelectOptionGroup } from "@/lib/utils/scales";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const PATTERNS: SelectOption[] = [
  { value: "eleko", label: "Eleko" },
  { value: "oniko", label: "Oniko" },
  { value: "alabere", label: "Alabere" },
  { value: "olokun", label: "Olokun", description: "Goddess of the sea" },
  { value: "ibadandun", label: "Ibadandun" },
  { value: "batik", label: "Batik", disabled: true },
];

const GROUPED: SelectOptionGroup[] = [
  {
    label: "Starch resist",
    options: [
      { value: "eleko", label: "Eleko" },
      { value: "olokun", label: "Olokun" },
    ],
  },
  {
    label: "Tied and stitched",
    options: [
      { value: "oniko", label: "Oniko" },
      { value: "alabere", label: "Alabere" },
    ],
  },
];

/* As the controls panel sees the props: `multiple` and the value's shape set together. */
type ComboboxStoryArgs = ComboboxBaseProps & {
  label?: ReactNode;
  "aria-label"?: string;
  multiple?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
};

/* The props type splits on `multiple`, but Storybook's args carry both halves, so a story
   that spreads them picks one first. */
type ChooseOne = Extract<ComboboxProps, { multiple?: false }>;

const meta = {
  title: "Composites/Forms/Combobox",
  component: Combobox as ComponentType<ComboboxStoryArgs>,
  args: {
    label: "Pattern",
    options: PATTERNS,
    onValueChange: fn(),
    onInputValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the field",
    },
    options: { control: false, description: "The options, in order" },
    multiple: {
      control: "boolean",
      description: "Lets the reader choose several, shown as tags",
    },
    value: {
      control: false,
      description: "The chosen value or values, to control the field",
    },
    defaultValue: {
      control: false,
      description: "The value or values chosen at first",
    },
    onValueChange: {
      control: false,
      description: "Called with the chosen value, or the list of them",
    },
    inputValue: {
      control: false,
      description: "The typed text, to control it",
    },
    onInputValueChange: {
      control: false,
      description: "Called with the typed text",
    },
    filter: {
      control: false,
      description: "Which options show for the typed text",
    },
    allowCustomValue: {
      control: "boolean",
      description: "Lets the reader add what they typed",
    },
    open: {
      control: false,
      description: "Whether the list is open, to control it",
    },
    onOpenChange: {
      control: false,
      description: "Called when the list opens or closes",
    },
    loading: {
      control: "boolean",
      description: "Shows that the options are arriving",
    },
    placeholder: {
      control: "text",
      description: "The text shown while the field is empty",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description: "A description under the field",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    name: { control: "text", description: "The name the value submits under" },
    disabled: { control: "boolean", description: "Turns the field off" },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The field's and the options' size",
    },
    maxHeight: { control: "text", description: "The tallest the list may get" },
    labels: {
      control: false,
      description: "The words the field shows and reads",
    },
  },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "20rem", minHeight: "18rem" }}>{Story()}</div>
    ),
  ],
} satisfies Meta<ComboboxStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A field that narrows a list of patterns as the reader types. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <Combobox
          {...(args as ChooseOne)}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so fields and buttons at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <Combobox
          {...(args as ChooseOne)}
          key={size}
          size={size}
          label={size}
        />
      ))}
    </div>
  ),
};

/** Options under group headings. */
export const WithGroups: Story = {
  args: { options: GROUPED },
};

/** Several patterns chosen, each shown as a tag. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["eleko", "oniko"] },
};

/** Free text: the reader can add a pattern that isn't in the list. */
export const AllowCustomValue: Story = {
  args: {
    multiple: true,
    allowCustomValue: true,
    label: "Keywords",
    placeholder: "Add a keyword",
  },
};

/** `maxHeight` sets how tall the list may get before it scrolls. Open it to see. */
export const CustomListHeight: Story = {
  args: { maxHeight: "8rem" },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description and an error under the field. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "The pattern on the cloth.",
    error: "Choose a pattern.",
  },
};

/** While results arrive, a spinner shows in the field and a message in the list. */
export const Loading: Story = {
  args: { loading: true, options: [] },
};

/** A choice the reader can see but not change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "eleko" },
};

/** `className` styles the text the reader types in, here with large gradient letters. */
export const CustomClasses: Story = {
  args: {
    defaultValue: "eleko",
    className:
      "text-xl font-bold text-gradient bg-linear-to-r from-violet-700 to-fuchsia-700 dark:from-violet-300 dark:to-fuchsia-300",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    await expect(field).toHaveAccessibleName("Pattern");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** Typing narrows the list and opens it; the arrows move, Enter chooses and fills the field. */
export const ActionsTypingNarrowsAndEnterChooses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await userEvent.type(field, "ol");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    const list = within(canvasElement.ownerDocument.body).getByRole("listbox", {
      name: "Pattern",
    });
    await expect(
      within(list)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["OlokunGoddess of the sea"]);
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("olokun");
    await expect(field).toHaveValue("Olokun");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** With `allowCustomValue`, an "Add" option ends the list and adds what's typed. */
export const ActionsAddWhatIsTyped: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true, allowCustomValue: true },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const field = within(canvasElement).getByRole("combobox", {
      name: "Pattern",
    });
    await userEvent.type(field, "Ofi");
    await userEvent.click(body.getByRole("option", { name: 'Add "Ofi"' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["Ofi"]);
    await userEvent.type(field, "Eleko");
    await expect(
      body.queryByRole("option", { name: 'Add "Eleko"' }),
    ).toBeNull();
  },
};

/** With `multiple`, choosing adds a tag and keeps the list open; Backspace in the empty field takes the last off. */
export const ActionsMultipleAddsAndRemovesTags: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await userEvent.click(field);
    await userEvent.click(body.getByRole("option", { name: "Oniko" }));
    await userEvent.click(body.getByRole("option", { name: "Eleko" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "oniko",
      "eleko",
    ]);
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("button", { name: "Remove Eleko" }),
    ).toBeInTheDocument();
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["oniko"]);
    await userEvent.click(canvas.getByRole("button", { name: "Remove Oniko" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
  },
};

/** With `filter={false}`, the list shows the options as given, for results filtered elsewhere. */
export const ActionsFilterOffShowsEveryOption: Story = {
  tags: ["behavior", "!autodocs"],
  args: { filter: false },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const field = within(canvasElement).getByRole("combobox", {
      name: "Pattern",
    });
    await userEvent.type(field, "zz");
    await expect(args.onInputValueChange).toHaveBeenLastCalledWith("zz");
    await expect(body.getAllByRole("option")).toHaveLength(PATTERNS.length);
  },
};

/** Leaving with a half-typed word puts the choice back, and leaving the field empty clears it. */
export const ActionsLeavingSettlesTheText: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "oniko" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await userEvent.type(field, "zz");
    await userEvent.tab();
    await expect(field).toHaveValue("Oniko");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.clear(field);
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(field).toHaveValue("");
  },
};

/** Pressing a chosen option again takes it off, and a disabled one can't be chosen. */
export const ActionsChoosingAgainTakesItOff: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true, defaultValue: ["oniko"] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(field);
    await userEvent.click(body.getByRole("option", { name: "Batik" }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(body.getByRole("option", { name: "Oniko" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
  },
};

/** A press on the space around the tags puts the caret in the text, as on a native field. */
export const ActionsPressingTheFrameFocusesTheText: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true, defaultValue: ["oniko"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await expect(field).not.toHaveFocus();
    await userEvent.click(
      canvasElement.querySelector('[data-slot="combobox-frame"]')!,
    );
    await expect(field).toHaveFocus();
  },
};

/** Down opens on the first option and Up on the last one the reader can choose; the Page keys jump between them. */
export const KeyboardOpensAtEitherEnd: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    const body = within(canvasElement.ownerDocument.body);
    const pointsAt = (name: string) =>
      expect(field).toHaveAttribute(
        "aria-activedescendant",
        body.getByRole("option", { name }).id,
      );
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    await pointsAt("Eleko");
    await userEvent.keyboard("{PageDown}");
    await pointsAt("Ibadandun");
    await userEvent.keyboard("{PageUp}");
    await pointsAt("Eleko");
    await userEvent.keyboard("{Escape}{ArrowUp}");
    /* Batik is last but disabled. */
    await pointsAt("Ibadandun");
  },
};

/** Alt with Down opens without moving; Alt with Up chooses the active option, or closes with none. */
export const KeyboardAltArrowsOpenAndChoose: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    field.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(field).not.toHaveAttribute("aria-activedescendant");
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowDown}{Alt>}{ArrowUp}{/Alt}");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("eleko");
  },
};

/** When the first match is disabled, Enter chooses the first one that isn't. */
export const KeyboardEnterPassesADisabledMatch: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    options: [
      { value: "batik", label: "Batik", disabled: true },
      { value: "bata", label: "Bata" },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await userEvent.type(field, "bat{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("bata");
    await expect(field).toHaveValue("Bata");
  },
};

/** The active option is pointed at with `aria-activedescendant`, and a disabled one is stepped over. */
export const KeyboardArrowsSkipADisabledOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await userEvent.click(field);
    await userEvent.keyboard("{End}");
    /* End moves the caret in a text field, so the list stays where it is until an arrow. */
    await userEvent.keyboard("{ArrowUp}");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      body.getByRole("option", { name: "Ibadandun" }).id,
    );
  },
};

/** Escape closes the list and puts the text back; a second Escape clears the field. */
export const KeyboardEscapeClosesThenClears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "oniko" },
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", {
      name: "Pattern",
    });
    await expect(field).toHaveValue("Oniko");
    await userEvent.click(field);
    await userEvent.type(field, "zz");
    await userEvent.keyboard("{Escape}");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toHaveValue("Oniko");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(field).toHaveValue("");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
  },
};

/** After a choice clears the typed letters, the arrow keys and Enter carry on from the option just chosen. */
export const KeyboardStaysOnTheChosenOption: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    const body = within(canvasElement.ownerDocument.body);
    /* Fourth of all the patterns, and the first that matches. */
    await userEvent.type(field, "olo{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["olokun"]);
    await expect(body.getAllByRole("option")).toHaveLength(PATTERNS.length);
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      body.getByRole("option", { name: /^Olokun/ }).id,
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
  },
};

/** Typing opens the list again after a choice, on the option already chosen. */
export const KeyboardReopensOnTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "alabere" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    const body = within(canvasElement.ownerDocument.body);
    const pointsAt = (name: string) =>
      expect(field).toHaveAttribute(
        "aria-activedescendant",
        body.getByRole("option", { name }).id,
      );
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    /* Every option shows, not only the ones the filled text matches. */
    await expect(body.getAllByRole("option")).toHaveLength(PATTERNS.length);
    await pointsAt("Alabere");
  },
};

/** With nothing matching, the list says so. */
export const AnnouncementsSayWhenNothingMatches: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", {
      name: "Pattern",
    });
    await userEvent.type(field, "qq");
    await expect(
      within(canvasElement.ownerDocument.body).getByRole("status"),
    ).toHaveTextContent("No matches");
  },
};

/** Taking a value off is read aloud, whether by its button, by Backspace or in the list, because focus says nothing of it. */
export const AnnouncementsSayWhatWasRemoved: Story = {
  tags: ["behavior", "!autodocs"],
  args: { multiple: true, defaultValue: ["eleko", "oniko", "alabere"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    const status = canvas.getByRole("status");
    await expect(status).toBeEmptyDOMElement();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Eleko" }));
    await expect(field).toHaveFocus();
    await expect(status).toHaveTextContent("Eleko removed");
    await userEvent.keyboard("{Backspace}");
    await expect(status).toHaveTextContent("Alabere removed");
    await userEvent.click(field);
    await userEvent.click(body.getByRole("option", { name: "Oniko" }));
    await expect(status).toHaveTextContent("Oniko removed");
    /* Choosing empties it, so taking the same one off again is a change to read. */
    await userEvent.click(body.getByRole("option", { name: "Oniko" }));
    await expect(status).toBeEmptyDOMElement();
  },
};

/** In error and typed in, the frame shows the same border and ring as a plain field. */
export const StatesErrorMatchesAPlainField: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: "Choose a pattern." },
  render: (args) => (
    <div className="grid max-w-xs gap-4">
      <Combobox label="Pattern" options={PATTERNS} error={args.error} />
      <Input label="Dyer" error="Enter a name." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox");
    const frame = field.closest('[data-slot="combobox-frame"]');
    if (!frame) throw new Error("no frame");
    const input = canvas.getByRole("textbox", { name: "Dyer" });
    /* The border and the ring fade between states, so read them once they settle. */
    await userEvent.click(input);
    await Promise.all(input.getAnimations().map((fade) => fade.finished));
    const { borderTopColor, boxShadow } = getComputedStyle(input);
    await userEvent.click(field);
    /* Forced colors paints a native border and a frame's in different system colors. */
    if (matchMedia("(forced-colors: active)").matches) return;
    /* The same red border and ring as a plain field's while it's typed in. */
    await waitFor(() =>
      expect([
        getComputedStyle(frame).borderTopColor,
        getComputedStyle(frame).boxShadow,
      ]).toEqual([borderTopColor, boxShadow]),
    );
  },
};

/** Each chosen value submits under `name`. */
export const FormsSendTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(
            new FormData(event.currentTarget).getAll("patterns").join(","),
          );
        }}
      >
        <Combobox
          label="Patterns"
          options={PATTERNS}
          multiple
          name="patterns"
          defaultValue={["eleko", "oniko"]}
          onValueChange={args.onValueChange}
        />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Remove Eleko" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(canvasElement.querySelector("output")).toHaveTextContent(
        /^oniko$/,
      ),
    );
  },
};

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Combobox {...(args as ChooseOne)} name="choice" defaultValue="oniko" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const field = canvas.getByRole("combobox", { name: "Pattern" });
    await userEvent.clear(field);
    await userEvent.type(field, "alab{Enter}");
    await expect(sent()).toEqual(["alabere"]);
    await expect(field).toHaveValue("Alabere");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["oniko"]));
    await waitFor(() => expect(field).toHaveValue("Oniko"));
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith("oniko"),
    );
  },
};

/** In right to left the text starts at the right and the chevron sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector('[data-slot="combobox-frame"]');
    const chevron = frame?.querySelector("svg");
    const box = frame?.getBoundingClientRect();
    await expect(
      (chevron?.getBoundingClientRect().left ?? 0) - (box?.left ?? 0),
    ).toBeLessThan((box?.width ?? 0) / 2);
  },
};
