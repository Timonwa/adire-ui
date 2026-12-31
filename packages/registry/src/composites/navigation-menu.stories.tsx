import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  NavigationMenu,
  type NavigationMenuItem,
} from "@/ui/composites/navigation-menu";
import { SIZES } from "@/lib/utils/scales";

/* Every link goes to "#", so following one in Storybook stays on the page. */
const ITEMS: NavigationMenuItem[] = [
  { id: "home", label: "Home", href: "#" },
  {
    id: "cloth",
    label: "Cloth",
    links: [
      {
        label: "Indigo cloth",
        href: "#indigo",
        description: "Dyed in Abeokuta",
      },
      { label: "Kola cloth", href: "#kola" },
      { label: "Starch resist", href: "#starch" },
    ],
  },
  {
    id: "dyers",
    label: "Dyers",
    links: [
      { label: "Meet the dyers", href: "#meet" },
      { label: "Visit a workshop", href: "#visit" },
    ],
  },
  { id: "journal", label: "Journal", href: "#journal" },
];

const meta = {
  title: "Composites/Navigation/NavigationMenu",
  component: NavigationMenu,
  args: {
    items: ITEMS,
  },
  argTypes: {
    items: { control: false, description: "The bar's items, in order" },
    label: { control: "text", description: "The landmark's accessible name" },
    currentHref: { control: "text", description: "The current page's address" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The bar's and panels' size",
    },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ minHeight: "16rem" }}>{Story()}</div>],
} satisfies Meta<typeof NavigationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const navRef = createRef<HTMLElement>();

/** A site header: links of their own, and groups whose buttons show a panel of links. */
export const Default: Story = {};

/** Each size sets the bar and its panels together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <NavigationMenu {...args} size={size} label={`Main, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** `currentHref` marks the link to the page the reader is on. */
export const CurrentPage: Story = {
  args: { currentHref: "#journal" },
};

/** `className` on the component reaches the links and menu names inside it, here for gradient pills. */
export const CustomClasses: Story = {
  args: {
    className:
      "[&_[data-slot=navigation-menu-list]>li>:is(a,button)]:rounded-full [&_[data-slot=navigation-menu-list]>li>:is(a,button)]:px-4 [&_[data-slot=navigation-menu-list]>li>:is(a,button)]:py-1.5 [&_[data-slot=navigation-menu-list]>li>:is(a,button)]:bg-linear-to-r [&_[data-slot=navigation-menu-list]>li>:is(a,button)]:from-violet-500/20 [&_[data-slot=navigation-menu-list]>li>:is(a,button)]:to-fuchsia-500/20",
  },
};

/** Only the link to the page the reader is on is announced as current. */
export const NamesTheCurrentPage: Story = {
  ...CurrentPage,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Journal" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      canvas.getByRole("link", { name: "Home" }),
    ).not.toHaveAttribute("aria-current");
  },
};

/** One panel at a time: opening another group closes the first, and pressing the open one again closes it. */
export const ActionsOpenOnePanelAtATime: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cloth = canvas.getByRole("button", { name: "Cloth" });
    const dyers = canvas.getByRole("button", { name: "Dyers" });
    await userEvent.click(cloth);
    await userEvent.click(dyers);
    await expect(dyers).toHaveAttribute("aria-expanded", "true");
    await expect(cloth).toHaveAttribute("aria-expanded", "false");
    /* Pressing the open group's button again closes it. */
    await userEvent.click(dyers);
    await expect(dyers).toHaveAttribute("aria-expanded", "false");
  },
};

/** A `ref` reaches the navigation landmark. */
export const ActionsTakeARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <NavigationMenu {...args} ref={navRef} />,
  play: async ({ canvasElement }) => {
    await expect(navRef.current).not.toBeNull();
    await expect(navRef.current).toBe(
      canvasElement.querySelector('[data-slot="navigation-menu"]'),
    );
  },
};

/** A group's button shows its panel, Tab moves into the links, and Escape closes and returns. */
export const KeyboardOpensThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("navigation", { name: "Main" }),
    ).toBeInTheDocument();
    const cloth = canvas.getByRole("button", { name: "Cloth" });
    await expect(cloth).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(cloth);
    await expect(cloth).toHaveAttribute("aria-expanded", "true");
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: /Indigo cloth/ }),
    ).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(cloth).toHaveFocus();
    await expect(cloth).toHaveAttribute("aria-expanded", "false");
  },
};

/** Focus leaving the nav closes the open panel. */
export const FocusLeavingClosesThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <>
      <NavigationMenu {...args} />
      <button type="button">After the nav</button>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dyers = canvas.getByRole("button", { name: "Dyers" });
    await userEvent.click(dyers);
    canvas.getByRole("button", { name: "After the nav" }).focus();
    await waitFor(() =>
      expect(dyers).toHaveAttribute("aria-expanded", "false"),
    );
  },
};

/** In right to left the first item sits rightmost, and a panel opens from its button's right edge. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const home = canvas.getByRole("link", { name: "Home" });
    const cloth = canvas.getByRole("button", { name: "Cloth" });
    await expect(home.getBoundingClientRect().left).toBeGreaterThan(
      cloth.getBoundingClientRect().left,
    );
    await userEvent.click(cloth);
    const panel = canvasElement.querySelector(
      '[data-slot="navigation-menu-panel"]',
    );
    await waitFor(() =>
      expect(
        Math.abs(
          (panel?.getBoundingClientRect().right ?? 0) -
            cloth.getBoundingClientRect().right,
        ),
      ).toBeLessThan(2),
    );
  },
};
