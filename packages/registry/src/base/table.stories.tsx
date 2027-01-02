import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/base/table";
import { SIZES, TABLE_VARIANTS } from "@/lib/utils/scales";

const PRICES = [
  { cloth: "Indigo wax", dyer: "Adeola Lawal", price: "$40" },
  { cloth: "Kola nut", dyer: "Gbemi Haruna", price: "$35" },
  { cloth: "Cassava starch", dyer: "Kemi Jimoh", price: "$28" },
  { cloth: "Camwood", dyer: "Musa Jibril", price: "$32" },
];

const meta = {
  title: "Base/Display/Table",
  component: Table,
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...TABLE_VARIANTS],
      description:
        "The lines the table draws: between rows, with a frame and a filled header, or around every cell",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Every cell's padding and text size together",
    },
    striped: { control: "boolean", description: "Shades every other body row" },
    regionLabel: {
      control: "text",
      description:
        "Names the box that scrolls and makes it a Tab stop, for a table wider than its container",
    },
    wrapperClassName: {
      control: false,
      description: "Classes for the box around the table that scrolls",
    },
  },
  render: (args) => (
    <Table {...args}>
      <TableCaption>Price list, night market</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Cloth</TableHead>
          <TableHead>Dyer</TableHead>
          <TableHead className="text-end">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PRICES.map((row) => (
          <TableRow key={row.cloth}>
            <TableCell>{row.cloth}</TableCell>
            <TableCell>{row.dyer}</TableCell>
            <TableCell className="text-end">{row.price}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A price list with a caption, a header, and rows. */
export const Default: Story = {};

/** Each look: a line between rows, a frame with a filled header, or a line around every cell. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TABLE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Table {...args} variant={variant} aria-label={`Prices, ${variant}`}>
            <TableHeader>
              <TableRow>
                <TableHead>Cloth</TableHead>
                <TableHead className="text-end">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PRICES.map((row) => (
                <TableRow key={row.cloth}>
                  <TableCell>{row.cloth}</TableCell>
                  <TableCell className="text-end">{row.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
};

/** Each size, from compact to roomy. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Table {...args} size={size} aria-label={`Prices, ${size}`}>
            <TableHeader>
              <TableRow>
                <TableHead>Cloth</TableHead>
                <TableHead className="text-end">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PRICES.map((row) => (
                <TableRow key={row.cloth}>
                  <TableCell>{row.cloth}</TableCell>
                  <TableCell className="text-end">{row.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
};

/** Every other body row shaded. */
export const Striped: Story = {
  args: { striped: true },
};

/** A last row that sums the ones above it. */
export const WithFooter: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Price list, night market</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Cloth</TableHead>
          <TableHead>Dyer</TableHead>
          <TableHead className="text-end">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PRICES.map((row) => (
          <TableRow key={row.cloth}>
            <TableCell>{row.cloth}</TableCell>
            <TableCell>{row.dyer}</TableCell>
            <TableCell className="text-end">{row.price}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row" colSpan={2}>
            Total
          </TableHead>
          <TableCell className="text-end">$135</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

/** A table wider than its container scrolls, in a named box keyboard users can reach. */
export const Scrolls: Story = {
  args: { regionLabel: "Price list", wrapperClassName: "max-w-48" },
};

/** `className` styles the table, here with a colored header, and `wrapperClassName` the box it scrolls in. */
export const CustomClasses: Story = {
  args: {
    className:
      "[&_thead]:bg-linear-to-r [&_thead]:from-violet-700 [&_thead]:to-fuchsia-700 [&_thead_th]:bg-transparent [&_caption]:px-3 [&_caption]:pb-2 [&_thead_th]:text-white",
    wrapperClassName: "rounded-2xl border border-violet-500",
  },
};

/** With `regionLabel`, the scrolling box is a named region in the Tab order; without it, it isn't. */
export const KeyboardReachesTheScrollingBox: Story = {
  tags: ["behavior", "!autodocs"],
  args: { regionLabel: "Price list", wrapperClassName: "max-w-48" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Price list" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await userEvent.tab();
    await expect(region).toHaveFocus();
  },
};
