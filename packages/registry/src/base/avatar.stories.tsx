import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import type { ComponentProps } from "react";
import { Avatar } from "@/ui/base/avatar";
import { ImageProvider } from "@/ui/base/image";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* Generated, not fetched: a remote portrait would make these stories depend on
   somebody else's uptime, and the tests run in CI. */
const PORTRAIT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b3d1"/><stop offset="1" stop-color="#7c5b83"/></linearGradient></defs><rect width="128" height="128" fill="url(#b)"/><circle cx="64" cy="48" r="22" fill="#f7f3f8"/><path d="M22 128c0-25 19-42 42-42s42 17 42 42z" fill="#f7f3f8"/></svg>`,
  );

const meta = {
  title: "Base/Display/Avatar",
  component: Avatar,
  args: {
    name: "Ada Lovelace",
    size: "md",
    radius: "full",
    tone: "auto",
  },
  argTypes: {
    src: {
      control: "text",
      description:
        "The photo's URL, shown in place of the initials unless it fails to load",
    },
    name: {
      control: "text",
      description:
        "The person's name, which gives the initials, the `auto` color and the default `alt`",
    },
    alt: {
      control: "text",
      description:
        'The photo\'s alt text and the accessible name, defaulting to `name`; `""` hides the avatar from screen readers',
    },
    fallbackLabel: {
      control: "text",
      description:
        "The accessible name when there's neither `name` nor `alt`, such as for the silhouette",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The diameter and the initials' text size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from `none` to `full`",
    },
    tone: {
      control: "select",
      options: [
        "auto",
        "primary",
        "secondary",
        "neutral",
        "success",
        "warning",
        "danger",
        "info",
      ],
      description:
        "The color behind the initials; `auto` picks one from `name`, so a person keeps the same color",
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With no image, the name becomes an initials chip in a tone derived from it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatar = canvas.getByRole("img", { name: "Ada Lovelace" });
    /* First + last word initials — middle names never leak in. */
    await expect(avatar).toHaveTextContent("AL");
  },
};

/** A real portrait wins over the initials. */
export const WithImage: Story = {
  args: {
    src: PORTRAIT,
    name: "Ada Lovelace",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByAltText("Ada Lovelace")).toBeVisible();
  },
};

/** Without a name there is nothing to abbreviate, so a silhouette stands in. */
export const NoNameSilhouette: Story = {
  args: { name: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Avatar" })).toBeVisible();
  },
};

/** Every size on the ladder, which is also every avatar diameter. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Avatar {...args} key={size} size={size} />
      ))}
    </div>
  ),
};

/**
 * With tone="auto" the chip color is derived from the name, so the same person keeps
 * the same color everywhere without anyone storing one.
 */
export const AutoTones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {[
        "Ada Lovelace",
        "Grace Hopper",
        "Alan Turing",
        "Katherine Johnson",
        "Tim Berners-Lee",
        "Margaret Hamilton",
      ].map((name) => (
        <Avatar {...args} key={name} name={name} />
      ))}
    </div>
  ),
};

/** The seven explicit tones (auto derives one of these from the name). */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {TONES.map((tone) => (
        <Avatar {...args} key={tone} tone={tone} name={tone} />
      ))}
    </div>
  ),
};

/** Every corner the radius axis can take. */
export const Radii: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Avatar {...args} key={radius} radius={radius} />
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

/** A portrait that fails to load falls back to the initials, never a broken glyph. */
export const BrokenImageFallsBack: Story = {
  args: {
    /* Bytes that fail to decode: the error fires at once, with no network to wait on. */
    src: "data:image/png;base64,AAAA",
    name: "Grace Hopper",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* onError flips to the initials chip instead of a broken-image glyph. */
    await expect(await canvas.findByText("GH")).toBeVisible();
  },
};

/** `alt=""` marks it decorative, so it is hidden from assistive tech rather than left unnamed. */
export const Decorative: Story = {
  args: { alt: "", name: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

/* Stands in for a framework's image component: it marks what it renders. */
function FrameworkImage(props: ComponentProps<"img">) {
  return <img {...props} data-framework="" />;
}

/** Inside an ImageProvider, the portrait renders through the app's image component. */
export const RendersThroughTheProvider: Story = {
  args: { src: PORTRAIT, name: "Adunni Ige" },
  render: (args) => (
    <ImageProvider component={FrameworkImage}>
      <Avatar {...args} />
    </ImageProvider>
  ),
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole("img", {
      name: "Adunni Ige",
    });
    await expect(image).toHaveAttribute("data-framework");
    await expect(image).toHaveAttribute("src", PORTRAIT);
  },
};

/** `imageAs` swaps the image component for one avatar. */
export const OneAvatarOverrides: Story = {
  args: { src: PORTRAIT, name: "Adunni Ige", imageAs: FrameworkImage },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: "Adunni Ige" }),
    ).toHaveAttribute("data-framework");
  },
};

/** With neither a name nor an alt, `fallbackLabel` names the silhouette, so an app can translate it. */
export const FallbackNameCanBeTranslated: Story = {
  args: { name: undefined, fallbackLabel: "Àwòrán" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Àwòrán" })).toBeVisible();
    await expect(canvas.queryByRole("img", { name: "Avatar" })).toBeNull();
  },
};

/** In right to left a row of avatars starts at the right, and the initials keep their order. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <Avatar {...args} name="Ada Lovelace" />
      <Avatar {...args} name="Grace Hopper" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const first = canvas.getByRole("img", { name: "Ada Lovelace" });
    const second = canvas.getByRole("img", { name: "Grace Hopper" });
    await expect(first).toHaveTextContent(/^AL$/);
    await expect(first.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      second.getBoundingClientRect().right,
    );
  },
};
