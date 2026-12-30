import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState, type ComponentProps } from "react";
import { AVATAR_TONES, Avatar } from "@/ui/base/avatar";
import { ImageProvider } from "@/ui/base/image";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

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
      options: [...AVATAR_TONES],
      description:
        "The color behind the initials; `auto` picks one from `name`, so a person keeps the same color",
    },
    allowedTones: {
      control: false,
      description:
        'The tones `tone="auto"` picks from, such as only the brand tones, so no avatar reads as a status',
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
        "How the tone is painted: a fill, a tint or an outline; the tint reads as identity rather than an action",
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

function SwapPhoto(props: ComponentProps<typeof Avatar>) {
  const [src, setSrc] = useState("data:image/png;base64,AAAA");
  return (
    <div className="flex items-center gap-3">
      <Avatar {...props} src={src} />
      <button type="button" onClick={() => setSrc(PORTRAIT)}>
        Load another photo
      </button>
    </div>
  );
}

/* Stands in for a framework's image component: it marks what it renders. */
function FrameworkImage(props: ComponentProps<"img">) {
  return <img {...props} data-framework="" />;
}

/** With no image, the name becomes an initials chip in a tone derived from it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatar = canvas.getByRole("img", { name: "Adeola Lawal" });
    /* First + last word initials — middle names never leak in. */
    await expect(avatar).toHaveTextContent("AL");
  },
};

/** Each look in one tone: a fill, a tint or an outline. */
export const Variants: Story = {
  args: { tone: "primary" },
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

/** Each tone. Left alone, an avatar picks one from the name. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {TONES.map((tone) => (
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByAltText("Adeola Lawal")).toBeVisible();
  },
};

/**
 * With `tone="auto"`, the color comes from the name, so a person keeps the same one
 * everywhere without anyone storing it.
 */
export const AutoTones: Story = {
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

/**
 * `allowedTones` limits the colors `auto` picks from, here to the two brand tones, so no
 * avatar reads as a status.
 */
export const AllowedTones: Story = {
  args: { allowedTones: ["primary", "secondary"] },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {["Adeola Lawal", "Gbemi Haruna", "Amina Tijani", "Musa Jibril"].map(
        (name) => (
          <Avatar {...args} key={name} name={name} />
        ),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Every avatar paints a brand tint, not a status color. */
    for (const avatar of canvas.getAllByRole("img")) {
      await expect(avatar.className).toMatch(/bg-(accent|secondary)-soft/);
    }
  },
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatar = canvas.getByRole("img", { name: "Adeola Lawal" });
    await expect(avatar.querySelector("svg")).not.toBeNull();
    await expect(avatar).not.toHaveTextContent("AL");
  },
};

/** With no name to shorten, a silhouette stands in. */
export const WithoutAName: Story = {
  args: { name: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Avatar" })).toBeVisible();
  },
};

/** With `href`, the avatar is a link, such as to the person's profile page. */
export const AsLink: Story = {
  args: { href: "/dyers/adeola", name: "Adeola Lawal" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Adeola Lawal" });
    await expect(link).toHaveAttribute("href", "/dyers/adeola");
    await expect(link).toHaveTextContent("AL");
    /* A link, not an image inside one. */
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

/** `className` styles the avatar, here with a shadow and a ring. */
export const CustomClasses: Story = {
  args: { className: "shadow-2 ring-2 ring-border" },
};

/** With neither a name nor an alt, `fallbackLabel` names the silhouette, so an app can translate it. */
export const NamesTheSilhouetteInYourOwnWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: { name: undefined, fallbackLabel: "Àwòrán" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Àwòrán" })).toBeVisible();
    await expect(canvas.queryByRole("img", { name: "Avatar" })).toBeNull();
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
    await expect(
      canvas.queryByRole("img", { name: "Gbemi Haruna" }),
    ).toBeNull();
  },
};

/** `alt=""` marks it decorative, so it is hidden from assistive tech rather than left unnamed. */
export const NamesNothingWhenDecorative: Story = {
  tags: ["behavior", "!autodocs"],
  args: { alt: "", name: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

/** Inside an ImageProvider, the portrait renders through the app's image component. */
export const ActionsRenderThroughYourImageComponent: Story = {
  tags: ["behavior", "!autodocs"],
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
export const ActionsSwapTheImageForOneAvatar: Story = {
  tags: ["behavior", "!autodocs"],
  args: { src: PORTRAIT, name: "Adunni Ige", imageAs: FrameworkImage },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: "Adunni Ige" }),
    ).toHaveAttribute("data-framework");
  },
};

/** A linked avatar is in the Tab order and follows its link on Enter. */
export const KeyboardFollowsALink: Story = {
  tags: ["behavior", "!autodocs"],
  /* The handler stops the navigation, so the test page stays where it is. */
  args: {
    href: "/dyers/adeola",
    name: "Adeola Lawal",
    onClick: fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    ),
  },
  play: async ({ args, canvasElement }) => {
    const link = within(canvasElement).getByRole("link", {
      name: "Adeola Lawal",
    });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** A portrait that fails to load falls back to the initials, never a broken glyph. */
export const StatesBrokenPhotoShowsInitials: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    /* Bytes that fail to decode: the error fires at once, with no network to wait on. */
    src: "data:image/png;base64,AAAA",
    name: "Gbemi Haruna",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* onError flips to the initials chip instead of a broken-image glyph. */
    await expect(await canvas.findByText("GH")).toBeVisible();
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
