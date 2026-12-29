import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  CARD_ORIENTATIONS,
  CARD_VARIANTS,
  Card,
  type CardAxes,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
  ELEVATION_STEPS,
} from "@/ui/composites/card";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Image } from "@/ui/base/image";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

/* A generated swatch, so the story needs no network and no binary in the repo. */
const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f3f6b"/><stop offset="1" stop-color="#7c5b83"/></linearGradient></defs><rect width="480" height="270" fill="url(#g)"/><circle cx="150" cy="120" r="60" fill="#e8dfec" opacity="0.35"/><circle cx="330" cy="170" r="90" fill="#e8dfec" opacity="0.2"/></svg>`,
  );

const meta = {
  title: "Composites/Display/Card",
  component: Card,
  args: {
    variant: "soft",
    tone: "neutral",
    size: "md",
    radius: "lg",
    elevation: "none",
    children: "A plain card, holding whatever you put in it.",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...CARD_VARIANTS],
      description:
        "How the card is painted: `solid` fills it, `soft` tints it, `outline` draws its border, `raised` is an opaque raised surface and `ghost` has none",
    },
    orientation: {
      control: "inline-radio",
      options: [...CARD_ORIENTATIONS],
      description:
        "Whether the card's parts stack or sit side by side, with a `CardImage` at the start",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The color family. With `soft`, `neutral` is your theme's card surface",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The padding, which `CardImage` and a divided `CardFooter` reach past",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from `none` to `full`",
    },
    elevation: {
      control: "select",
      options: [...ELEVATION_STEPS],
      description: "Adds a shadow from your theme's ramp, from `1` to `4`",
    },
    href: {
      control: "text",
      description: "Makes the whole card one link to this address",
    },
    linkAs: {
      control: false,
      description:
        'Replaces the router link for this one card, such as `"a"` so the browser handles the address',
    },
    as: {
      control: false,
      description:
        "The element the card renders, such as `article` or `li`, when it has no `href`",
    },
    children: {
      control: false,
      description:
        "The card's content, such as a `CardHeader` and a `CardBody`",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/* The composed stories build the card by hand, so they take only the axes — the
   polymorphic href/as union cannot be spread blindly. */
const axes = ({ variant, tone, size, radius, elevation }: CardAxes) => ({
  variant,
  tone,
  size,
  radius,
  elevation,
});

/** A bare `<Card>`: `soft` and `neutral`, your theme's card surface. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/A plain card/)).toBeVisible();
  },
};

/** `as` picks the element: `article` for standalone content, `li` inside a list. */
export const SemanticElement: Story = {
  args: { as: "article" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("article")).toBeVisible();
  },
};

/** One link for the whole card, so a title, image and metadata share one tab stop. */
export const AsLink: Story = {
  args: {
    href: "/posts/typography",
    children: (
      <>
        <CardTitle>Type at small sizes</CardTitle>
        <CardDescription>
          What changes below 14px, and which of the usual rules stop applying.
        </CardDescription>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link");
    await expect(link).toHaveAttribute("href", "/posts/typography");
    /* Everything inside is one stop, not three. */
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
  },
};

/** Every variant in every tone. `soft` and `neutral` is your theme's card surface. */
export const VariantsAndTones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "grid",
            gap: "0.75rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
          }}
        >
          {TONES.map((tone) => (
            <Card {...args} key={tone} variant={variant} tone={tone}>
              {`${variant} · ${tone}`}
            </Card>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const tone of TONES) {
      const card = canvas.getByText(`outline · ${tone}`);
      await expect(getComputedStyle(card).backgroundColor).not.toBe(
        "rgba(0, 0, 0, 0)",
      );
    }
  },
};

/**
 * Padding, and the inset every section bleeds against, so an image can still reach the
 * card's edge.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Card {...args} key={size} size={size}>
          {`Size ${size}`}
        </Card>
      ))}
    </div>
  ),
};

/** Rounding of the card and of anything clipped to its edge. */
export const Radii: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
      }}
    >
      {RADIUS_STEPS.map((radius) => (
        <Card {...args} key={radius} radius={radius}>
          {radius}
        </Card>
      ))}
    </div>
  ),
};

/** The elevation ramp, on a flat outline card so the shadow is the only variable. */
export const Elevations: Story = {
  args: { variant: "outline" },
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1.5rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(8rem, 1fr))",
      }}
    >
      {ELEVATION_STEPS.map((elevation) => (
        <Card {...args} key={elevation} elevation={elevation}>
          {elevation}
        </Card>
      ))}
    </div>
  ),
};

/**
 * The composable shape: media that reaches the card's edge, a header with an
 * action slot, a body, and a footer with a full-width rule.
 */
export const Composed: Story = {
  args: { size: "md", children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Card {...axes(args)} as="article">
        <CardImage>
          <Image
            src={PHOTO}
            alt="Indigo-dyed cloth drying on a line"
            aspect="video"
            radius="none"
          />
        </CardImage>
        <CardHeader action={<Badge tone="success">New</Badge>}>
          <CardTitle>Adire workshop</CardTitle>
          <CardDescription>Lagos · Saturday, 10am</CardDescription>
        </CardHeader>
        <CardBody>
          Learn to dye a cloth from start to finish: folding, tying and two
          rounds of indigo. Materials included.
        </CardBody>
        <CardFooter divided>
          <Button size="sm">Reserve a place</Button>
          <Button size="sm" variant="ghost" tone="neutral">
            Details
          </Button>
        </CardFooter>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A real article with a real heading, not a div of styled text. */
    await expect(canvas.getByRole("article")).toBeVisible();
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Adire workshop" }),
    ).toBeVisible();
    await expect(canvas.getByRole("img")).toHaveAccessibleName(
      "Indigo-dyed cloth drying on a line",
    );
  },
};

/** The whole composed card as one link, still a single Tab stop. */
export const ComposedAsLink: Story = {
  args: { href: "/workshops/adire", children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Card {...axes(args)} href="/workshops/adire">
        <CardImage>
          <Image src={PHOTO} alt="" aspect="video" radius="none" />
        </CardImage>
        <CardHeader>
          <CardTitle>Adire workshop</CardTitle>
          <CardDescription>Lagos · Saturday, 10am</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("link");
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    /* A display class in the link branch would win the class merge against the
		   flex layout and silently collapse every section gap. */
    await expect(getComputedStyle(card).display).toBe("flex");
    await expect(getComputedStyle(card).rowGap).not.toBe("normal");
  },
};

/** Sections keep their spacing at every size, because they bleed against a token. */
export const ComposedSizes: Story = {
  args: { children: undefined },
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))",
      }}
    >
      {SIZES.map((size) => (
        <Card {...axes(args)} key={size} size={size}>
          <CardImage>
            <Image src={PHOTO} alt="" aspect="video" radius="none" />
          </CardImage>
          <CardHeader>
            <CardTitle>Size {size}</CardTitle>
          </CardHeader>
          <CardFooter divided>
            <Button size="xs">Action</Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};

/** `raised` is an opaque surface with a border, for a theme whose card surface lets the page show through; `ghost` has no surface. */
export const RaisedAndGhost: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        gridTemplateColumns: "1fr 1fr",
      }}
    >
      <Card {...args} variant="raised">
        raised
      </Card>
      <Card {...args} variant="ghost">
        ghost
      </Card>
    </div>
  ),
};

/** With `orientation="horizontal"`, the image sits at the start, reaching the card's edges, beside the rest. */
export const Horizontal: Story = {
  args: { children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "32rem" }}>
      <Card {...axes(args)} orientation="horizontal" as="article">
        <CardImage>
          <Image
            src={PHOTO}
            alt="Indigo cloth drying on a line"
            aspect="square"
            radius="none"
          />
        </CardImage>
        <CardBody>
          <CardTitle>Adire workshop</CardTitle>
          <CardDescription>Lagos, Saturday at 10am</CardDescription>
        </CardBody>
      </Card>
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A linked card is one link, not a clickable box: one tab stop, followed by Enter, with
 * the focus ring drawn around the whole card.
 */
export const KeyboardFollowsALinkedCard: Story = {
  args: { href: "/posts/typography" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("link");
    await expect(getComputedStyle(card).outlineStyle).toBe("none");
    await userEvent.tab();
    await expect(card).toHaveFocus();
    await expect(getComputedStyle(card).outlineStyle).not.toBe("none");
    await expect(getComputedStyle(card).outlineWidth).not.toBe("0px");
  },
};

/**
 * During a view transition the browser's overlay takes the pointer, so a hovered card
 * loses `:hover`. Its lift holds until the transition ends, so it doesn't dip and rise
 * under a still cursor.
 */
export const LiftHoldsThroughAViewTransition: Story = {
  args: {
    href: "/cloths/indigo",
    children: (
      <>
        <CardTitle>Indigo cloths</CardTitle>
        <CardDescription data-testid="stock">Twelve in stock.</CardDescription>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("link");
    /* One delay per transitioned property: the lift, its shadow, border and background. */
    const delays = () =>
      new Set(getComputedStyle(card).transitionDelay.split(", "));
    await expect(delays()).toEqual(new Set(["0s"]));

    const transition = document.startViewTransition(() => {
      canvas.getByTestId("stock").textContent = "Eleven in stock.";
    });
    await transition.ready;
    await expect(delays()).toEqual(new Set(["1s"]));
    await transition.finished;
    await expect(delays()).toEqual(new Set(["0s"]));
  },
};

/** A raised card is opaque, unlike a tinted one in a translucent theme, so nothing behind it shows through. */
export const RaisedIsOpaque: Story = {
  args: { variant: "raised", children: "Raised" },
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('[data-slot="card"]')!;
    const color = getComputedStyle(card).backgroundColor;
    /* Forced colors paints its own background, so the check holds outside it. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(color).not.toMatch(/rgba\([^)]*,\s*0(\.\d+)?\)$/);
    await expect(color).not.toBe("transparent");
  },
};

/** In a horizontal card the image sits beside the body, from the card's top to its bottom edge. */
export const HorizontalImageBesideTheBody: Story = {
  args: { children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "32rem" }}>
      <Card {...axes(args)} orientation="horizontal">
        <CardImage>
          <Image src={PHOTO} alt="Indigo cloth" aspect="square" radius="none" />
        </CardImage>
        <CardBody>Adire workshop</CardBody>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cardElement = canvasElement.querySelector(
      '[data-slot="card"]',
    ) as HTMLElement;
    /* The image bleeds to the padding edge, which sits inside the card's border. */
    const border =
      parseFloat(getComputedStyle(cardElement).borderTopWidth) || 0;
    const outer = cardElement.getBoundingClientRect();
    const card = {
      top: outer.top + border,
      bottom: outer.bottom - border,
      left: outer.left + border,
      right: outer.right - border,
    };
    const image = canvasElement
      .querySelector('[data-slot="card-image"]')!
      .getBoundingClientRect();
    const body = canvasElement
      .querySelector('[data-slot="card-body"]')!
      .getBoundingClientRect();
    await expect(Math.abs(image.top - card.top)).toBeLessThan(1);
    await expect(Math.abs(image.bottom - card.bottom)).toBeLessThan(1);
    await expect(body.top).toBeLessThan(image.bottom);
    const start = document.documentElement.dir === "rtl" ? "right" : "left";
    await expect(Math.abs(image[start] - card[start])).toBeLessThan(1);
  },
};

/** In right to left a header's action sits at the card's left, after the title. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Card {...axes(args)}>
        <CardHeader action={<Badge tone="success">New</Badge>}>
          <CardTitle>Adire workshop</CardTitle>
          <CardDescription>Lagos · Saturday, 10am</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const title = canvas
      .getByRole("heading", { name: "Adire workshop" })
      .getBoundingClientRect();
    const action = canvas.getByText("New").getBoundingClientRect();
    await expect(action.right).toBeLessThanOrEqual(title.left);
  },
};
