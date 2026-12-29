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
    label: "On this page",
    offset: 80,
    size: "md",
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

/** A page's headings beside it, with the first marked as current until the reader scrolls. */
export const Default: Story = {};

/** The current heading set from outside, such as by your own scroll tracking. */
export const Controlled: Story = {
  args: { activeId: "toc-dyeing" },
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      {SIZES.map((size) => (
        <TableOfContents
          key={size}
          {...args}
          label={`On this page, ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A named landmark of in-page links, with exactly one marked as the current location. */
export const NamedLandmarkOfLinks: Story = {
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

/** Scrolling a heading past the line marks its link as current and reports it. */
export const ScrollingMarksTheCurrentHeading: Story = {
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
