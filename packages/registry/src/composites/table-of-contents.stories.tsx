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
    items: { control: false, description: "The page's headings, in order" },
    label: {
      control: "text",
      description: "The list's heading and the landmark's name",
    },
    hideLabel: {
      control: "boolean",
      description: "Hides the label but keeps it as the landmark's name",
    },
    activeId: {
      control: false,
      description: "The heading marked as current, to control it",
    },
    onActiveChange: {
      control: false,
      description: "Called when scrolling makes a heading current",
    },
    offset: {
      control: "number",
      description: "How far from the top a heading counts as reached",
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

/** A named landmark of in-page links, with exactly one marked as the current location. */
export const NamesTheLinksAndTheCurrentOne: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "On this page" });
    const links = within(nav).getAllByRole("link");
    await expect(links).toHaveLength(ITEMS.length);
    await expect(links[0]).toHaveAttribute("href", "#toc-waxing");
    await expect(
      links.filter((link) => link.hasAttribute("aria-current")),
    ).toHaveLength(1);
  },
};

/** `activeId` marks the heading your app says, such as from its own scroll tracking. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { activeId: "toc-dyeing" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The page is at its first heading, and the app's choice still wins. */
    await expect(
      canvas.getByRole("link", { name: "Dyeing in indigo" }),
    ).toHaveAttribute("aria-current");
    await expect(
      canvas.getByRole("link", { name: "Waxing the cloth" }),
    ).not.toHaveAttribute("aria-current");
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

/** In right to left the rule sits at the right and deeper headings indent from the right. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const outer = canvas
      .getByRole("link", { name: "Waxing the cloth" })
      .getBoundingClientRect();
    const inner = canvas.getByRole("link", { name: "Choosing a pattern" });
    const text = document.createRange();
    text.selectNodeContents(inner);
    await expect(text.getBoundingClientRect().right).toBeLessThan(
      outer.right - 12,
    );
  },
};
