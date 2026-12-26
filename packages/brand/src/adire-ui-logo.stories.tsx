import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import {
  ADIRE_UI_LOGO_COLORS,
  ADIRE_UI_LOGO_VARIANTS,
  AdireUiLogo,
} from "./adire-ui-logo";

/* The sizes to check a mark at: 16px is the favicon, 24px the site header. */
const ICON_HEIGHTS = [16, 20, 24, 32, 48] as const;
const LOGO_HEIGHTS = [20, 24, 32, 48] as const;

const meta = {
  title: "Foundations/Brand/AdireUiLogo",
  component: AdireUiLogo,
  // The colors are fixed, so each story picks the mode its artwork is drawn for.
  globals: { mode: "light" },
  args: { variant: "logo", color: "dark", label: "Adire UI" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...ADIRE_UI_LOGO_VARIANTS],
      description: "The mark with the name beside it, or the mark alone",
    },
    color: {
      control: "inline-radio",
      options: [...ADIRE_UI_LOGO_COLORS],
      description:
        "The artwork's color: dark on light backgrounds, light on dark ones",
    },
    label: {
      control: "text",
      description:
        'Accessible name; "" hides the logo when text or a link beside it already names Adire UI',
    },
    height: { control: "number" },
  },
} satisfies Meta<typeof AdireUiLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The logo as the site header draws it: the mark and the name, 24px high, on a light page. */
export const Default: Story = {};

/** The mark on its own, for every square slot: the favicon, avatars, app icons. */
export const Icon: Story = { args: { variant: "icon" } };

/** The light artwork, for dark backgrounds. */
export const Light: Story = {
  globals: { mode: "dark" },
  args: { color: "light" },
};

/** The icon from the 16px favicon up, and the logo from its 20px minimum up. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-4">
        {ICON_HEIGHTS.map((height) => (
          <AdireUiLogo key={height} {...args} variant="icon" height={height} />
        ))}
      </div>
      <div className="flex flex-col items-start gap-4">
        {LOGO_HEIGHTS.map((height) => (
          <AdireUiLogo key={height} {...args} variant="logo" height={height} />
        ))}
      </div>
    </div>
  ),
};

/** Beside its own name, the icon is hidden from assistive technology so "Adire UI" is read once. */
export const BesideItsName: Story = {
  args: { variant: "icon", label: "" },
  render: (args) => (
    <p className="flex items-center gap-2 font-semibold text-heading">
      <AdireUiLogo {...args} />
      Adire UI
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
    await expect(canvas.getByText("Adire UI")).toBeVisible();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Outlined type is invisible to assistive technology, so the logo is an image named
 * "Adire UI" rather than a picture nobody hears.
 */
export const NamedAsAnImage: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Adire UI" })).toBeVisible();
  },
};
