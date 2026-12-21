import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  ListFilterMenu,
  type ListFilterGroup,
} from "@/ui/components/list-filter-menu";

const STATUSES = [
  { value: "", label: "Any status" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

const AUTHORS = [
  { value: "", label: "Any author" },
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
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
  title: "Components/Overlay/ListFilterMenu",
  component: ListFilterMenu,
  args: {
    filters: FILTERS,
    sort: {
      options: SORTS,
      sortBy: "name",
      sortOrder: "asc",
      onValueChange: fn(),
    },
    isDirty: false,
    busy: false,
    onReset: fn(),
  },
  argTypes: {
    filters: {
      control: false,
      description: "One group per field the list narrows by",
    },
    sort: {
      control: false,
      description:
        "Fields to sort on and the order; leave out for a fixed order",
    },
    isDirty: {
      control: "boolean",
      description:
        "Anything narrowed or re-sorted — shows the dot and enables Clear",
    },
    busy: { control: "boolean", description: "Disables every control inside" },
    trigger: {
      control: "inline-radio",
      options: ["icon", "text"],
      description:
        "An icon button for the whole menu, or a button naming what it holds",
    },
    label: { control: "text", description: "Names the button and the panel" },
    appliedLabel: {
      control: "text",
      description: "Added to the button's name while filters are applied",
    },
    sortByLabel: { control: "text" },
    orderLabel: { control: "text" },
    ascendingLabel: { control: "text" },
    descendingLabel: { control: "text" },
    resetLabel: { control: "text" },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof ListFilterMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every control behind one button, so a toolbar stays one button wide. */
export const Default: Story = {};

/**
 * Applied filters are out of sight inside the panel, so the trigger carries a dot
 * and says so in its name, and Clear turns on.
 */
export const Filtered: Story = {
  args: { isDirty: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: /filters applied/i }),
    ).toBeVisible();
  },
};

/** Any number of filters: a list with one passes one, a list with four passes four. */
export const OneFilter: Story = {
  args: { filters: FILTERS.slice(0, 1) },
};

const DYES = [
  { value: "indigo", label: "Indigo" },
  { value: "kola", label: "Kola" },
  { value: "camwood", label: "Camwood" },
];

/** A filter that takes several values at once — checkboxes under the filter's name. */
function MultiChoiceMenu(args: Parameters<typeof ListFilterMenu>[0]) {
  const [dyes, setDyes] = useState<string[]>([]);
  return (
    <ListFilterMenu
      {...args}
      isDirty={dyes.length > 0}
      filters={[
        ...FILTERS.slice(0, 1),
        {
          key: "dye",
          label: "Dye",
          multiple: true,
          options: DYES,
          values: dyes,
          onValueChange: setDyes,
        },
      ]}
    />
  );
}

/** A filter can take several values at once: none checked means all of them. */
export const WithAMultiChoiceFilter: Story = {
  render: (args) => <MultiChoiceMenu {...args} />,
};

/** A list with one fixed order passes no sort: the panel holds only its filters. */
export const WithoutSort: Story = {
  args: { sort: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const panel = await canvas.findByRole("group", { name: "Filter" });
    await expect(
      within(panel).queryByRole("combobox", { name: "Sort by" }),
    ).toBeNull();
    await expect(within(panel).queryByRole("radiogroup")).toBeNull();
  },
};

/** Clear works once there is something to clear. */
export const Clearing: Story = {
  args: { isDirty: true, onReset: fn() },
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
    await expect(args.onReset).toHaveBeenCalled();
  },
};

/** Nothing inside can be touched while the list is fetching the next set. */
export const Busy: Story = {
  args: { busy: true, isDirty: true },
  render: function Render(args) {
    const [order, setOrder] = useState<"asc" | "desc">("asc");
    return (
      <ListFilterMenu
        {...args}
        sort={{
          options: SORTS,
          sortBy: "name",
          sortOrder: order,
          onValueChange: (_, next) => setOrder(next),
        }}
      />
    );
  },
};

/** Every word it shows can be replaced, for a UI that isn't in English. */
export const CustomWording: Story = {
  args: {
    isDirty: true,
    label: "Filtrer et trier",
    appliedLabel: "filtres appliqués",
    sortByLabel: "Trier par",
    orderLabel: "Ordre",
    ascendingLabel: "Croissant",
    descendingLabel: "Décroissant",
    resetLabel: "Effacer les filtres",
  },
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

/**
 * A text trigger names what the panel holds, for a toolbar that shows each filter on
 * its own — one menu per filter, and one for the sort. Leave out `onReset` where there
 * is nothing to clear, as with the sort alone.
 */
export const WithATextTrigger: Story = {
  args: {
    trigger: "text",
    label: "Status",
    filters: FILTERS.slice(0, 1),
    sort: undefined,
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The panel is a named group holding every control, so a screen reader is told
 * what it has opened rather than being dropped into a run of loose selects.
 */
export const PanelIsNamed: Story = {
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
export const TriggerNameIsReadOnce: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter and sort" });
    trigger.focus();
    await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
    await expect(trigger).not.toHaveAttribute("aria-describedby");
    await expect(trigger).toHaveAccessibleName("Filter and sort");
  },
};

/**
 * Clear is always in the panel, disabled while nothing is applied, so it is found in
 * the same place every time.
 */
export const ClearStaysInPlace: Story = {
  args: { isDirty: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    await expect(
      await canvas.findByRole("button", { name: "Clear filters" }),
    ).toBeDisabled();
  },
};

/**
 * A multi-choice filter's checkboxes sit in a group named by the filter, so each is
 * announced as "Dye, Indigo", and checking two keeps both.
 */
export const MultiChoiceKeepsEveryValue: Story = {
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

/** A text trigger's name starts with its visible text, and says when filters apply. */
export const TextTriggerSaysWhatItHolds: Story = {
  args: { trigger: "text", label: "Status", isDirty: true, sort: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", {
      name: "Status, filters applied",
    });
    await expect(trigger).toHaveTextContent("Status");
  },
};
