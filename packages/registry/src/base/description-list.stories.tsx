import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  DESCRIPTION_LIST_ORIENTATIONS,
  DescriptionList,
  DescriptionListItem,
} from "@/ui/base/description-list";

const ORDER = [
  { term: "Dyer", description: "Adeola Lawal" },
  { term: "Cloth", description: "Indigo wax, 4 yards" },
  { term: "Market", description: "Night market, stall 12" },
];

const meta = {
  title: "Base/Display/DescriptionList",
  component: DescriptionList,
  args: { items: ORDER },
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
      <DescriptionListItem term="Dyer">Adeola Lawal</DescriptionListItem>
      <DescriptionListItem term="Colors">
        <span>Indigo</span>, <span>kola nut</span>
      </DescriptionListItem>
    </DescriptionList>
  ),
};

/** `className` on the component reaches the terms inside it, here for gradient text. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=description-list-term]:w-fit **:data-[slot=description-list-term]:bg-linear-to-r **:data-[slot=description-list-term]:from-violet-700 **:data-[slot=description-list-term]:to-fuchsia-700 **:data-[slot=description-list-term]:text-gradient dark:**:data-[slot=description-list-term]:from-violet-300 dark:**:data-[slot=description-list-term]:to-fuchsia-300",
  },
};

/** It's a native `<dl>`, so screen readers read each term with its description. */
export const NamesPairTermsWithDescriptions: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const terms = canvas.getAllByRole("term");
    const details = canvas.getAllByRole("definition");
    await expect(terms).toHaveLength(3);
    await expect(details).toHaveLength(3);
    await expect(terms[0]).toHaveTextContent("Dyer");
    await expect(details[0]).toHaveTextContent("Adeola Lawal");
  },
};

/** Horizontal lines every description up in one column, clear of the terms, whatever each term's length. */
export const LayoutDescriptionsLineUp: Story = {
  tags: ["behavior", "!autodocs"],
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
    const { left, right } = term.getBoundingClientRect();
    const detail = details[0]!.getBoundingClientRect();
    const columnGap = getComputedStyle(term.closest("dl")!).columnGap;
    /* Whichever side the term is on, the list's own gap keeps the two apart. */
    await expect(
      Math.max(detail.left - right, left - detail.right),
    ).toBeCloseTo(parseFloat(columnGap), 0);
  },
};

/** In right to left, a horizontal list puts each term at the right and its description to its left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
