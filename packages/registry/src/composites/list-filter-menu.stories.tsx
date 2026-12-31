import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  LIST_FILTER_MENU_TRIGGER_VARIANTS,
  ListFilterMenu,
  type ListFilterGroup,
} from "@/ui/composites/list-filter-menu";
import type { SortDirection } from "@/lib/utils/scales";

const STATUSES = [
  { value: "", label: "Any status" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

const AUTHORS = [
  { value: "", label: "Any author" },
  { value: "adeola", label: "Adeola Lawal" },
  { value: "gbemi", label: "Gbemi Haruna" },
];

const SORTS = [
  { value: "name", label: "Name" },
  { value: "installs", label: "Installs" },
  { value: "updatedAt", label: "Last updated" },
];

const FILTERS: ListFilterGroup[] = [
  {
    key: "status",
    label: "Status",
    options: STATUSES,
    value: "",
    onValueChange: fn(),
  },
  {
    key: "author",
    label: "Author",
    options: AUTHORS,
    value: "",
    onValueChange: fn(),
  },
];

const meta = {
  title: "Composites/Overlay/ListFilterMenu",
  component: ListFilterMenu,
  args: {
    filters: FILTERS,
    onOpenChange: fn(),
  },
  argTypes: {
    open: {
      control: false,
      description: "Whether the panel is open, to control it",
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the panel starts open",
    },
    onOpenChange: {
      control: false,
      description: "Called when the panel opens or closes",
    },
    className: {
      control: "text",
      description: "Classes for the panel",
    },
    filters: {
      control: false,
      description: "The filters the panel shows, in order",
    },
    sort: {
      control: false,
      description:
        "The sort fields and order; leave it out for a list with one fixed order",
    },
    dirty: {
      control: "boolean",
      description:
        "Whether anything is changed from its default: adds the dot and turns on the clear button",
    },
    onClear: {
      control: false,
      description: "Called when the reader presses the clear button",
    },
    busy: {
      control: "boolean",
      description: "Makes the panel's controls inert while the list fetches",
    },
    triggerVariant: {
      control: "inline-radio",
      options: [...LIST_FILTER_MENU_TRIGGER_VARIANTS],
      description:
        "A filter icon with a tooltip, or a button showing the label",
    },
    label: { control: "text", description: "Names the trigger and the panel" },
    labels: {
      control: "object",
      description:
        "The panel's words, to replace any of the English defaults, such as for translation",
    },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof ListFilterMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const DYES = [
  { value: "indigo", label: "Indigo" },
  { value: "kola", label: "Kola" },
  { value: "camwood", label: "Camwood" },
];

/** A filter that takes several values at once: checkboxes under the filter's name. */
function MultiChoiceMenu({
  fetchingMs,
  ...args
}: Parameters<typeof ListFilterMenu>[0] & { fetchingMs?: number }) {
  const [dyes, setDyes] = useState<string[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const onDyesChange = (next: string[]) => {
    setDyes(next);
    if (fetchingMs === undefined) return;
    setIsFetching(true);
    setTimeout(() => setIsFetching(false), fetchingMs);
  };
  return (
    <ListFilterMenu
      {...args}
      busy={args.busy || isFetching}
      dirty={dyes.length > 0}
      onClear={() => {
        args.onClear?.();
        setDyes([]);
      }}
      filters={[
        ...FILTERS.slice(0, 1),
        {
          key: "dye",
          label: "Dye",
          multiple: true,
          options: DYES,
          values: dyes,
          onValueChange: onDyesChange,
        },
      ]}
    />
  );
}

/** Every control behind one button, so a toolbar stays one button wide. */
export const Default: Story = {};

/** A sort beside the filters: what to sort by, and which way. */
export const WithSort: Story = {
  args: {
    sort: {
      options: SORTS,
      value: { columnId: "name", direction: "asc" },
      onValueChange: fn(),
    },
    onClear: fn(),
  },
};

/** Any number of filters: a list with one passes one, a list with four passes four. */
export const OneFilter: Story = {
  args: { filters: FILTERS.slice(0, 1) },
};

/** A filter can take several values at once: none checked means all of them. */
export const WithAMultiChoiceFilter: Story = {
  render: (args) => <MultiChoiceMenu {...args} />,
};

/** An option's `count` shows beside its label, and is part of its name. */
export const WithCounts: Story = {
  args: {
    filters: [
      {
        key: "dye",
        label: "Dye",
        multiple: true,
        options: [
          { value: "indigo", label: "Indigo", count: 24 },
          { value: "kola", label: "Kola", count: 9 },
          { value: "camwood", label: "Camwood", count: 0 },
        ],
        values: [],
        onValueChange: fn(),
      },
    ],
    defaultOpen: true,
  },
};

/**
 * `triggerVariant="text"` shows a word on the button, for a toolbar with one menu for
 * each filter.
 */
export const WithATextTrigger: Story = {
  args: {
    triggerVariant: "text",
    label: "Status",
    filters: FILTERS.slice(0, 1),
    sort: undefined,
  },
};

/** `label` and `labels` replace every word, here in French. */
export const WithYourOwnWords: Story = {
  args: {
    ...WithSort.args,
    dirty: true,
    label: "Filtrer et trier",
    labels: {
      applied: "filtres appliqués",
      sortBy: "Trier par",
      order: "Ordre",
      ascending: "Croissant",
      descending: "Décroissant",
      clear: "Effacer les filtres",
    },
  },
};

/** `dirty` puts a dot on the button, says so in its name and turns Clear on. */
export const Filtered: Story = {
  args: { ...WithSort.args, dirty: true },
};

/** While the list is fetching, nothing in the panel can be pressed. */
export const Busy: Story = {
  args: { busy: true, dirty: true },
  render: function Render(args) {
    const [order, setOrder] = useState<SortDirection>("asc");
    return (
      <ListFilterMenu
        {...args}
        sort={{
          options: SORTS,
          value: { columnId: "name", direction: order },
          onValueChange: (next) => setOrder(next.direction),
        }}
      />
    );
  },
};

/** Clear works once there's something to clear. */
export const Clearing: Story = {
  args: { ...WithSort.args, dirty: true, onClear: fn() },
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950",
  },
};

/**
 * The panel is a named group holding every control, so a screen reader is told
 * what it has opened rather than being dropped into a run of loose selects.
 */
export const NamesThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const panel = canvas.getByRole("group", { name: "Filter and sort" });
    await waitFor(() => expect(panel).toBeVisible());
    /* Each filter names its own control; Order is a fieldset of radios, so it
		   is a group rather than a select. */
    await expect(
      within(panel).getByRole("combobox", { name: "Status" }),
    ).toBeVisible();
    await expect(
      within(panel).getByRole("combobox", { name: "Author" }),
    ).toBeVisible();
    await expect(
      within(panel).getByRole("combobox", { name: "Sort by" }),
    ).toBeVisible();
    await expect(
      within(panel).getByRole("group", { name: "Order" }),
    ).toBeVisible();
  },
};

/** The tip is the button's name, so a screen reader reads it once, not twice. */
export const NamesTheButtonOnce: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter and sort" });
    trigger.focus();
    await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
    await expect(trigger).not.toHaveAttribute("aria-describedby");
    await expect(trigger).toHaveAccessibleName("Filter and sort");
  },
};

/** A text trigger's name starts with its visible text, and says when filters apply. */
export const NamesTheTextButtonByItsWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    triggerVariant: "text",
    label: "Status",
    dirty: true,
    sort: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", {
      name: "Status, filters applied",
    });
    await expect(trigger).toHaveTextContent("Status");
  },
};

/** An option's `count` is read as part of its name, such as "Indigo (24)". */
export const NamesCountEachOption: Story = {
  ...WithCounts,
  tags: ["behavior", "!autodocs"],
  play: async () => {
    await expect(
      await within(document.body).findByRole("checkbox", {
        name: "Indigo (24)",
      }),
    ).toBeInTheDocument();
  },
};

/** `label` and `labels` rename the button, the panel and the controls inside it. */
export const NamesEverythingInYourOwnWords: Story = {
  ...WithYourOwnWords,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Filtrer et trier, filtres appliqués",
      }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("group", { name: "Filtrer et trier" }),
      ).toBeVisible(),
    );
    await expect(
      canvas.getByRole("button", { name: "Effacer les filtres" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("radio", { name: "Décroissant" }),
    ).toBeInTheDocument();
  },
};

/** With `dirty`, the button's name says that filters are applied. */
export const NamesSayFiltersApply: Story = {
  ...Filtered,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: /filters applied/i }),
    ).toBeVisible();
  },
};

/** The panel's open state can be controlled, and every open and close is reported. */
export const ActionsReportOpening: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <ListFilterMenu
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange?.(next);
            setOpen(next);
          }}
        />
        <button type="button" onClick={() => setOpen(true)}>
          Show the filters
        </button>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByRole("group", { name: "Filter and sort" }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show the filters" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("group", { name: "Filter and sort" }),
      ).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

/**
 * A multi-choice filter's checkboxes sit in a group named by the filter, so each is
 * announced as "Dye, Indigo", and checking two keeps both.
 */
export const ActionsKeepEveryCheckedValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  render: (args) => <MultiChoiceMenu {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const dye = await canvas.findByRole("group", { name: "Dye" });
    await userEvent.click(
      within(dye).getByRole("checkbox", { name: "Indigo" }),
    );
    await userEvent.click(within(dye).getByRole("checkbox", { name: "Kola" }));
    await expect(
      within(dye).getByRole("checkbox", { name: "Indigo" }),
    ).toBeChecked();
    await expect(
      within(dye).getByRole("checkbox", { name: "Kola" }),
    ).toBeChecked();
    await expect(
      within(dye).getByRole("checkbox", { name: "Camwood" }),
    ).not.toBeChecked();
    /* Something is applied now, so the trigger says so. */
    await expect(
      canvas.getByRole("button", { name: /filters applied/i }),
    ).toBeVisible();
  },
};

/** Pressing Clear filters in the open panel calls `onClear`. */
export const ActionsClearReportsThePress: Story = {
  ...Clearing,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("group", { name: "Filter and sort" }),
      ).toBeVisible(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear filters" }),
    );
    await expect(args.onClear).toHaveBeenCalled();
  },
};

/**
 * The whole panel works from the keyboard: Enter opens it with focus on the first control,
 * Tab moves through the rest, Space checks a box, and Escape closes it and returns focus.
 */
export const KeyboardReachesEveryControl: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  render: (args) => <MultiChoiceMenu {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /filter and sort/i });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(
      canvas.queryByRole("group", { name: "Filter and sort" }),
    ).toBeNull();
    await userEvent.keyboard("{Enter}");

    const panel = await canvas.findByRole("group", { name: "Filter and sort" });
    const inPanel = within(panel);
    await waitFor(() =>
      expect(inPanel.getByRole("combobox", { name: /Status/ })).toHaveFocus(),
    );

    const checkboxes = inPanel.getAllByRole("checkbox");
    for (const checkbox of checkboxes) {
      await userEvent.tab();
      await expect(checkbox).toHaveFocus();
    }
    const last = checkboxes.at(-1);
    await expect(last).not.toBeChecked();
    await userEvent.keyboard(" ");
    await expect(last).toBeChecked();

    await userEvent.tab();
    await expect(
      inPanel.getByRole("combobox", { name: /Sort by/ }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      inPanel.getByRole("radio", { name: "Ascending" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      inPanel.getByRole("button", { name: "Clear filters" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter and sort" }),
      ).toBeNull(),
    );
    await expect(trigger).toHaveFocus();
  },
};

/** Clearing turns Clear off under the reader's focus, and focus stays on it (2.4.3). */
export const FocusStaysOnClear: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  render: (args) => <MultiChoiceMenu {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const dye = await canvas.findByRole("group", { name: "Dye" });
    await userEvent.click(
      within(dye).getByRole("checkbox", { name: "Indigo" }),
    );
    const clear = canvas.getByRole("button", { name: "Clear filters" });
    await expect(clear).not.toHaveAttribute("aria-disabled");
    clear.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(clear).toHaveAttribute("aria-disabled", "true"));
    await expect(clear).toHaveFocus();
  },
};

/**
 * While the list refetches, the panel's controls are inert; focus waits on the panel's
 * content instead of falling to the page, and goes back to the checkbox after (2.4.3).
 */
export const FocusStaysWhileBusy: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  render: (args) => <MultiChoiceMenu {...args} fetchingMs={600} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const dye = await canvas.findByRole("group", { name: "Dye" });
    const indigo = within(dye).getByRole("checkbox", { name: "Indigo" });
    indigo.focus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(indigo.closest("[inert]")).not.toBeNull());
    await expect(document.activeElement).not.toBe(document.body);
    await expect(
      canvasElement.ownerDocument.querySelector(
        '[data-slot="list-filter-menu-busy"]',
      ),
    ).toHaveFocus();
    await waitFor(() => expect(indigo).toHaveFocus());
    await expect(indigo).toBeChecked();
  },
};

/**
 * Clear is always in the panel, unavailable while nothing is applied, so it is found in
 * the same place every time.
 */
export const StatesClearStaysInPlace: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args, dirty: false, onClear: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const clear = await canvas.findByRole("button", { name: "Clear filters" });
    await expect(clear).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(clear);
    await expect(args.onClear).not.toHaveBeenCalled();
  },
};

/** In right-to-left the panel, aligned to the end, meets its trigger's left edge. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSort.args },
  globals: { dir: "rtl" },
  /* Room on both sides, so the panel sits where it's placed rather than shifted. */
  decorators: [
    (Story) => (
      <div style={{ padding: "0 20rem" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter and sort" });
    await userEvent.click(trigger);
    const panel = await canvas.findByRole("group", { name: "Filter and sort" });
    await waitFor(() =>
      expect(
        Math.abs(
          panel.getBoundingClientRect().left -
            trigger.getBoundingClientRect().left,
        ),
      ).toBeLessThan(1),
    );
  },
};
