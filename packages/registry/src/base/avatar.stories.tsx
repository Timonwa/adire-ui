import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState, type ComponentProps } from "react";
import { AVATAR_TONES, Avatar } from "@/ui/base/avatar";
import { Button } from "@/ui/base/button";
import { ImageProvider } from "@/ui/base/image";
import { PASSIVE_VARIANTS, RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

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
    name: "Adeola Lawal",
  },
  argTypes: {
    src: {
      control: "text",
      description:
        "The photo's URL; without one, or when it fails to load, the initials show",
    },
    name: {
      control: "text",
      description:
        "The person's name, which gives the initials, the `auto` color, and the accessible name",
    },
    alt: {
      control: "text",
      description:
        'The photo\'s alt text and the accessible name, defaulting to `name`; `""` hides the avatar from screen readers, unless it has `href`',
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
      options: [...AVATAR_TONES],
      description:
        "The color behind the initials; `auto` makes one from `name`, so a person keeps the same color",
    },
    href: {
      control: "text",
      description:
        "Renders the avatar as a link to this address, such as the person's profile, through your router's link",
    },
    variant: {
      control: "select",
      options: [...PASSIVE_VARIANTS],
      description:
        "How the tone is painted behind the initials: as a fill, a tint, or an outline",
    },
    fallback: {
      control: false,
      description:
        "What shows when there's no photo or it fails, such as an icon, in place of the initials or the silhouette",
    },
    onLoadingStatusChange: {
      description:
        "Called with `loaded` or `error` when the photo finishes loading or fails, such as to log broken photo links",
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Starts on bytes that fail to decode: the error fires at once, with no network to wait on. */
function SwapPhoto(props: ComponentProps<typeof Avatar>) {
  const [src, setSrc] = useState("data:image/png;base64,AAAA");
  return (
    <div className="flex items-center gap-3">
      <Avatar {...props} src={src} />
      <Button variant="outline" onClick={() => setSrc(PORTRAIT)}>
        Load another photo
      </Button>
    </div>
  );
}

/* Stands in for a framework's image component: it marks what it renders. */
function FrameworkImage(props: ComponentProps<"img">) {
  return <img {...props} data-framework="" />;
}

/** With no image, the name becomes initials on a color made from it. */
export const Default: Story = {};

/** Each look: a fill, a tint, or an outline. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{variant}</p>
          <Avatar {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each tone. Left alone, an avatar makes its own color from the name. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {AVATAR_TONES.map((tone) => (
        <div
          key={tone}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{tone}</p>
          <Avatar {...args} tone={tone} />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the diameter and the initials together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{size}</p>
          <Avatar {...args} size={size} />
        </div>
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <div
          key={radius}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{radius}</p>
          <Avatar {...args} radius={radius} />
        </div>
      ))}
    </div>
  ),
};

/** A photo takes the place of the initials. */
export const WithImage: Story = {
  args: {
    src: PORTRAIT,
    name: "Adeola Lawal",
  },
};

/**
 * With `tone="auto"`, the color comes from the name, so a person keeps the same one
 * everywhere without anyone storing it.
 */
export const ColorsFromNames: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {[
        "Adeola Lawal",
        "Gbemi Haruna",
        "Amina Tijani",
        "Kemi Jimoh",
        "Tim Berners-Lee",
        "Maryam Hamisu",
      ].map((name) => (
        <Avatar {...args} key={name} name={name} />
      ))}
    </div>
  ),
};

/** Your own fallback, such as a dyer's icon, in place of the initials. */
export const CustomFallback: Story = {
  args: {
    fallback: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className="size-1/2"
      >
        <path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" />
      </svg>
    ),
  },
};

/** With no name to shorten, a silhouette stands in. */
export const WithoutAName: Story = {
  args: { name: undefined },
};

/** With `href`, the avatar is a link, such as to the person's profile page. */
export const AsLink: Story = {
  args: { href: "/dyers/adeola", name: "Adeola Lawal" },
};

/** `className` styles the avatar, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className: "bg-linear-to-br from-violet-700 to-fuchsia-700 text-white",
  },
};

/**
 * A linked avatar keeps a name even with `alt=""`, since a link with no name can't be
 * understood. A plain avatar with `alt=""` is hidden.
 */
export const NamesEveryLink: Story = {
  tags: ["behavior", "!autodocs"],
  args: { href: "/dyers/adeola", name: "Adeola Lawal", alt: "" },
  render: (args) => (
    <>
      <Avatar {...args} />
      <Avatar name="Gbemi Haruna" alt="" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Adeola Lawal" }),
    ).toBeVisible();
    /* Neither the hidden avatar nor an image inside the link. */
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

/** The portrait renders through the app's image component, set by an ImageProvider or by `imageAs` on one avatar. */
export const ActionsRenderThroughYourImageComponent: Story = {
  tags: ["behavior", "!autodocs"],
  args: { src: PORTRAIT, name: "Adunni Ige" },
  render: (args) => (
    <>
      <ImageProvider component={FrameworkImage}>
        <Avatar {...args} />
      </ImageProvider>
      <Avatar {...args} imageAs={FrameworkImage} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const images = within(canvasElement).getAllByRole("img", {
      name: "Adunni Ige",
    });
    await expect(images).toHaveLength(2);
    for (const image of images) {
      await expect(image).toHaveAttribute("data-framework");
      await expect(image).toHaveAttribute("src", PORTRAIT);
    }
  },
};

/** A new photo after a failed one shows, rather than the initials staying for good. */
export const StatesNewPhotoReplacesABrokenOne: Story = {
  tags: ["behavior", "!autodocs"],
  args: { name: "Gbemi Haruna", onLoadingStatusChange: fn() },
  render: (args) => <SwapPhoto {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("GH")).toBeVisible();
    await expect(args.onLoadingStatusChange).toHaveBeenCalledWith("error");
    await expect(canvas.queryByAltText("Gbemi Haruna")).toBeNull();
    await userEvent.click(canvas.getByRole("button"));
    await expect(await canvas.findByAltText("Gbemi Haruna")).toBeVisible();
    await waitFor(() =>
      expect(args.onLoadingStatusChange).toHaveBeenLastCalledWith("loaded"),
    );
    await expect(canvas.queryByText("GH")).toBeNull();
  },
};
