import type { Meta, StoryObj } from "@storybook/react-vite";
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
        "The terms and their descriptions, for a list built from data; pass `DescriptionListItem`s as children instead to style one pair",
    },
    orientation: {
      control: "inline-radio",
      options: [...DESCRIPTION_LIST_ORIENTATIONS],
      description: "Whether each term sits above its description or beside it",
    },
    divided: {
      control: "boolean",
      description: "Draws a line between the pairs",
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

/** A line between the pairs. */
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
