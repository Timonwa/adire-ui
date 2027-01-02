import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import {
  TableOfContents,
  type TableOfContentsItem,
} from "@/ui/composites/table-of-contents";
import { SIZES } from "@/lib/utils/scales";

const ITEMS: TableOfContentsItem[] = [
  { id: "toc-waxing", label: "Waxing the cloth" },
  { id: "toc-patterns", label: "Choosing a pattern", level: 2 },
  { id: "toc-dyeing", label: "Dyeing in indigo" },
  { id: "toc-drying", label: "Drying and washing" },
];

/* A page with tall sections, so scrolling moves the current heading. */
function Page({ children }: { children: ReactNode }) {
  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 14rem", gap: "2rem" }}
    >
      <article>
        {ITEMS.map((item) => (
          <section key={item.id} style={{ minHeight: "70vh" }}>
            <h2
              id={item.id}
              style={{ fontWeight: 600, marginBlockEnd: "0.5rem" }}
            >
              {item.label}
            </h2>
            <p>Notes from the dyers at the Itoku market.</p>
          </section>
        ))}
      </article>
      <div style={{ position: "sticky", top: "1rem", alignSelf: "start" }}>
        {children}
      </div>
    </div>
  );
}

const meta = {
  title: "Composites/Navigation/TableOfContents",
  component: TableOfContents,
  args: {
    items: ITEMS,
    onActiveChange: fn(),
  },
  argTypes: {
    items: {
      control: false,
      description:
        "The page's headings, in order, each with an `id` and a `label`, and a `level` to nest it",
    },
    label: {
      control: "text",
      description: "The title over the list, and the landmark's name",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the title, and keeps it as the landmark's name",
    },
    activeId: {
      control: false,
      description:
        "The `id` of the heading marked as current, to choose it yourself",
    },
    onActiveChange: {
      control: false,
      description:
        "Called with a heading's `id` when scrolling the window makes it current",
    },
    offset: {
      control: "number",
      description:
        "How far from the top of the window a heading counts as reached, in pixels",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The text size of the label and the links",
    },
  },
  parameters: { layout: "padded" },
  render: (args) => (
    <Page>
      <TableOfContents {...args} />
    </Page>
  ),
} satisfies Meta<typeof TableOfContents>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A page's headings beside it, with the one being read marked as you scroll. */
export const Default: Story = {};

/** Each size sets the links' text and the heading above them. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      {SIZES.map((size) => (
        <TableOfContents key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** `className` on the component reaches the current link inside it, here for a gradient that fades out. */
export const CustomClasses: Story = {
  args: {
    className:
      "[&_[aria-current]]:border-violet-500 [&_[aria-current]]:bg-linear-to-r [&_[aria-current]]:from-violet-500/30 [&_[aria-current]]:to-transparent [&_[aria-current]]:text-text",
  },
};

/** Scrolling a heading past the line marks its link as current and reports it. */
export const ActionsScrollingMarksTheCurrentHeading: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dyeing = canvas.getByRole("link", { name: "Dyeing in indigo" });
    await expect(dyeing).not.toHaveAttribute("aria-current");
    document.getElementById("toc-dyeing")?.scrollIntoView({ block: "start" });
    await waitFor(() =>
      expect(dyeing).toHaveAttribute("aria-current", "location"),
    );
    await expect(args.onActiveChange).toHaveBeenCalledWith("toc-dyeing");
    await expect(
      canvas.getByRole("link", { name: "Waxing the cloth" }),
    ).not.toHaveAttribute("aria-current");
    window.scrollTo(0, 0);
  },
};
