import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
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
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

const CARD_RADII = RADIUS_STEPS.filter((radius) => radius !== "full");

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
    children: "A plain card, holding whatever you put in it.",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...CARD_VARIANTS],
      description:
        "How the card is painted: `outline` has a border, and `raised` adds a shadow",
    },
    orientation: {
      control: "inline-radio",
      options: [...CARD_ORIENTATIONS],
      description:
        "Whether the card's parts stack or sit side by side, with a `CardImage` at the start",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The padding and the gap between the parts, from `xs` to `3xl`",
    },
    radius: {
      control: "select",
      options: [...CARD_RADII],
      description: "The corners, from `none` to `3xl`",
    },
    elevation: {
      control: "select",
      options: [...ELEVATION_STEPS],
      description:
        "Adds a shadow from your theme, from `1` to `4`, in place of the `raised` card's own",
    },
    href: {
      control: "text",
      description: "Makes the whole card one link to this address",
    },
    linkAs: {
      control: false,
      description:
        "Replaces your router's link for this one card, such as `a` so the browser handles the address",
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
const axes = ({ variant, size, radius, elevation }: CardAxes) => ({
  variant,
  size,
  radius,
  elevation,
});

/* One plain card for every story that compares an option, so the option is what stands
   out. Composed shows every part, the image included. */
function WorkshopParts() {
  return (
    <>
      <CardHeader>
        <CardTitle>Adire workshop</CardTitle>
        <CardDescription>Lagos, Saturday at 10am</CardDescription>
      </CardHeader>
      <CardBody>Learn to fold, tie and dye a cloth of your own.</CardBody>
    </>
  );
}

/** A card with nothing but its content. */
export const Default: Story = {};

/** Each look: a border, or a border and a shadow. Both are filled, so a colored page never shows through. */
export const Variants: Story = {
  args: { children: undefined },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-6">
      {CARD_VARIANTS.map((variant) => (
        <div key={variant} className="grid gap-2">
          <p className="text-sm text-muted">{variant}</p>
          <Card {...axes(args)} variant={variant}>
            <WorkshopParts />
          </Card>
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the padding and the space between the parts. */
export const Sizes: Story = {
  args: { children: undefined },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-6">
      {SIZES.map((size) => (
        <div key={size} className="grid gap-2">
          <p className="text-sm text-muted">{size}</p>
          <Card {...axes(args)} size={size}>
            <WorkshopParts />
          </Card>
        </div>
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  args: { children: undefined },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-6">
      {CARD_RADII.map((radius) => (
        <div key={radius} className="grid gap-2">
          <p className="text-sm text-muted">{radius}</p>
          <Card {...axes(args)} radius={radius}>
            <WorkshopParts />
          </Card>
        </div>
      ))}
    </div>
  ),
};

/** Each shadow. */
export const Elevations: Story = {
  args: { children: undefined },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] items-start gap-6">
      {ELEVATION_STEPS.map((elevation) => (
        <div key={elevation} className="grid gap-2">
          <p className="text-sm text-muted">{elevation}</p>
          <Card {...axes(args)} elevation={elevation}>
            <WorkshopParts />
          </Card>
        </div>
      ))}
    </div>
  ),
};

/**
 * Every part together: an image that reaches the edges, a header with something at its end,
 * a body, and a footer under a line.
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
          <CardDescription>Lagos, Saturday at 10am</CardDescription>
        </CardHeader>
        <CardBody>Learn to fold, tie and dye a cloth of your own.</CardBody>
        <CardFooter divided>
          <Button size="sm">Reserve a place</Button>
          <Button size="sm" variant="ghost" tone="neutral">
            Details
          </Button>
        </CardFooter>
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
            alt="Indigo-dyed cloth drying on a line"
            aspect="square"
            radius="none"
          />
        </CardImage>
        <div className="grid content-start gap-4">
          <WorkshopParts />
        </div>
      </Card>
    </div>
  ),
};

/** `as` picks the element: `article` for content that stands alone, `li` inside a list. */
export const SemanticElement: Story = {
  args: { as: "article", children: <WorkshopParts />, className: "max-w-sm" },
};

/** The whole card as one link, so its title and words are one Tab stop. */
export const AsLink: Story = {
  args: {
    href: "/workshops/adire",
    children: <WorkshopParts />,
    className: "max-w-sm",
  },
};

/** The composed card as one link, still a single Tab stop. It leaves the buttons out, because a link can't hold one. */
export const ComposedAsLink: Story = {
  args: { href: "/workshops/adire", children: undefined },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Card {...axes(args)} href="/workshops/adire">
        <CardImage>
          <Image src={PHOTO} alt="" aspect="video" radius="none" />
        </CardImage>
        <CardHeader action={<Badge tone="success">New</Badge>}>
          <CardTitle>Adire workshop</CardTitle>
          <CardDescription>Lagos, Saturday at 10am</CardDescription>
        </CardHeader>
        <CardBody>Learn to fold, tie and dye a cloth of your own.</CardBody>
      </Card>
    </div>
  ),
};

/** `className` styles the card, here with a gradient. Each part takes its own. */
export const CustomClasses: Story = {
  args: {
    children: <WorkshopParts />,
    className:
      "max-w-sm rounded-3xl border-0 bg-linear-to-br from-violet-800 to-fuchsia-700 text-white **:data-[slot=card-description]:text-white",
  },
};

/**
 * During a view transition the browser's overlay takes the pointer, so a hovered card
 * loses `:hover`. Its lift holds until the transition ends, so it doesn't dip and rise
 * under a still cursor.
 */
export const StatesLiftHoldsThroughAViewTransition: Story = {
  tags: ["behavior", "!autodocs"],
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
