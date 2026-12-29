import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  DESCRIPTION_LIST_ORIENTATIONS,
  DescriptionList,
  DescriptionListItem,
} from "@/ui/base/description-list";

const ORDER = [
  { term: "Dyer", description: "Ada Lovelace" },
  { term: "Cloth", description: "Indigo wax, 4 yards" },
  { term: "Market", description: "Night market, stall 12" },
];

const meta = {
  title: "Base/Display/DescriptionList",
  component: DescriptionList,
  args: { items: ORDER, orientation: "vertical" },
  argTypes: {
    items: {
      control: false,
      description:
        "The terms and their descriptions, for a list built from data",
    },
    orientation: {
      control: "inline-radio",
      options: [...DESCRIPTION_LIST_ORIENTATIONS],
      description: "Whether each term sits above its description or beside it",
    },
    divided: {
      control: "boolean",
      description: "Draws a line between the entries",
    },
  },
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An order's details, each term above its description. */
export const Default: Story = {};

/** Terms beside their descriptions, lined up in one column. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** A line between the entries. */
export const Divided: Story = {
  args: { divided: true },
};

/** Built from `DescriptionListItem`s, for a description that holds more than text. */
export const FromParts: Story = {
  args: { items: undefined },
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionListItem term="Dyer">Ada Lovelace</DescriptionListItem>
      <DescriptionListItem term="Colors">
        <span>Indigo</span>, <span>kola nut</span>
      </DescriptionListItem>
    </DescriptionList>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It's a native `<dl>`, so screen readers read each term with its description. */
export const TermsAndDescriptionsPair: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const terms = canvas.getAllByRole("term");
    const details = canvas.getAllByRole("definition");
    await expect(terms).toHaveLength(3);
    await expect(details).toHaveLength(3);
    await expect(terms[0]).toHaveTextContent("Dyer");
    await expect(details[0]).toHaveTextContent("Ada Lovelace");
  },
};

/** Horizontal lines every description up in one column, whatever each term's length. */
export const DescriptionsLineUp: Story = {
  args: { orientation: "horizontal" },
  play: async ({ canvasElement }) => {
    const details = within(canvasElement).getAllByRole("definition");
    const lefts = details.map((detail) => detail.getBoundingClientRect().left);
    await expect(new Set(lefts.map(Math.round)).size).toBe(1);
    const term = within(canvasElement).getAllByRole("term")[0]!;
    /* Beside the term, not under it. */
    await expect(details[0]!.getBoundingClientRect().top).toBeLessThan(
      term.getBoundingClientRect().bottom,
    );
  },
};

/** In right to left, a horizontal list puts each term at the right and its description to its left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { orientation: "horizontal" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const term = canvas.getAllByRole("term")[0]!;
    const detail = canvas.getAllByRole("definition")[0]!;
    await expect(term.getBoundingClientRect().left).toBeGreaterThan(
      detail.getBoundingClientRect().right,
    );
  },
};
