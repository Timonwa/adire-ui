import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState, type ComponentProps } from "react";
import { Button } from "@/ui/base/button";
import { Figure } from "@/ui/base/figure";
import { Image, ImageProvider } from "@/ui/base/image";
import { RADIUS_STEPS } from "@/lib/utils/scales";

/* Deterministic local artwork — stories never depend on the network. */
const DEMO_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5b83"/><stop offset="1" stop-color="#93556a"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="290" cy="90" r="50" fill="#f7f3f8" opacity="0.8"/><path d="M0 300 L150 130 L260 240 L330 170 L400 240 V300 Z" fill="#2e1d33" opacity="0.7"/></svg>',
)}`;

const meta = {
  title: "Base/Display/Image",
  component: Image,
  args: {
    src: DEMO_SRC,
    alt: "Abstract landscape",
  },
  argTypes: {
    src: {
      control: "text",
      description: "The image's address; an empty string shows the fallback",
    },
    alt: {
      control: "text",
      description:
        'What the image shows, kept when the file fails; `""` only for a decorative image',
    },
    aspect: {
      control: "text",
      description:
        'The frame\'s shape: `auto`, `square`, `video`, `portrait`, `wide` or a ratio such as `"4/3"`',
    },
    fit: {
      control: "select",
      options: ["cover", "contain", "fill", "none", "scale-down"],
      description: "How the picture fills the frame, as CSS `object-fit` does",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The frame's corners, from `none` to `full`",
    },
    shimmer: {
      control: "boolean",
      description: "Shows a shimmer on the frame until the image loads",
    },
    wrapperClassName: {
      control: "text",
      description: "Classes for the frame, which sets the size, such as `w-64`",
    },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/* A file the browser can't decode: it fails without touching the network. */
const BROKEN_SRC = "data:image/png;base64,AAAA";

function SwapSource(props: ComponentProps<typeof Image>) {
  const [src, setSrc] = useState(BROKEN_SRC);
  return (
    <div className="flex flex-col items-start gap-3">
      <Image {...props} src={src} />
      <Button variant="outline" onClick={() => setSrc(DEMO_SRC)}>
        Load another file
      </Button>
    </div>
  );
}

/* Stands in for a framework's image component: it marks what it renders. */
function FrameworkImage(props: ComponentProps<"img">) {
  return <img {...props} data-framework="" />;
}

/* Like a framework image in fill mode: absolutely positioned against its parent. */
function FillImage(props: ComponentProps<"img">) {
  return <img {...props} className="absolute inset-0 size-full object-cover" />;
}

/**
 * Loaded only as the reader nears it, in a frame that keeps its shape so the page
 * doesn't jump when the file arrives.
 */
export const Default: Story = {};

/**
 * The corners, from square to round. The frame is clipped, not the file, so you can
 * change the picture without cutting it again.
 */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div
          key={radius}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{radius}</p>
          <Image
            {...args}
            radius={radius}
            aspect="square"
            wrapperClassName="w-24"
          />
        </div>
      ))}
    </div>
  ),
};

/** Each frame shape. */
export const Aspects: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: "1rem",
        alignItems: "flex-start",
        flexWrap: "wrap",
      }}
    >
      {(["square", "video", "portrait", "wide"] as const).map((aspect) => (
        <Figure key={aspect} caption={aspect}>
          <Image {...args} aspect={aspect} wrapperClassName="w-48" />
        </Figure>
      ))}
    </div>
  ),
};

/** Any other shape, as a `"<width>/<height>"` string that TypeScript checks. */
export const CustomAspects: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {(["4/3", "2/1", "1/2", "5/4"] as const).map((aspect) => (
        <Figure key={aspect} caption={aspect}>
          <Image {...args} aspect={aspect} wrapperClassName="w-40" />
        </Figure>
      ))}
    </div>
  ),
};

/** How the picture fills a frame of another shape. */
export const Fits: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {(["cover", "contain", "fill", "none", "scale-down"] as const).map(
        (fit) => (
          <Figure key={fit} caption={fit}>
            <Image
              {...args}
              fit={fit}
              aspect="square"
              wrapperClassName="w-40 bg-bg-subtle"
            />
          </Figure>
        ),
      )}
    </div>
  ),
};

/**
 * Loaded at once, for the one image at the top of the page. Loading that one lazily
 * delays what the reader sees first.
 */
export const Eager: Story = {
  args: { loading: "eager" },
};

/** Your own content in the frame when there's no picture to show. */
export const CustomFallback: Story = {
  args: {
    src: "",
    wrapperClassName: "w-64",
    fallbackClassName:
      "flex-col gap-2 bg-accent-soft font-medium text-accent-text",
    fallback: (
      <>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-10"
        >
          <path d="M3 8h4l2-3h6l2 3h4v11H3z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        No cover yet
      </>
    ),
  },
};

/** `wrapperClassName` styles the frame around the picture, here with a tilted white print. `className` styles the picture itself. */
export const CustomClasses: Story = {
  args: {
    wrapperClassName:
      "w-64 rotate-2 rounded-none border-12 border-b-48 border-white shadow-xl",
  },
};

/** Your `onLoad` runs, and Image's own still clears the shimmer. */
export const ActionsRunYourHandlersToo: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onLoad: fn(), loading: "eager" },
  play: async ({ canvasElement, args }) => {
    await waitFor(() => expect(args.onLoad).toHaveBeenCalled());
    const frame = canvasElement.querySelector('[data-slot="image-frame"]');
    await waitFor(() => expect(frame).not.toHaveClass("skeleton"));
  },
};

/** Inside an ImageProvider, the picture renders through the app's image component. */
export const ActionsRenderThroughYourImageComponent: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <ImageProvider component={FrameworkImage}>
      <Image {...args} />
    </ImageProvider>
  ),
  play: async ({ canvasElement, args }) => {
    const image = within(canvasElement).getByRole("img");
    await expect(image).toHaveAttribute("data-framework");
    await expect(image).toHaveAttribute("src", args.src);
    await expect(image).toHaveAttribute("alt", args.alt);
  },
};

/** `imageAs` swaps the image component for one instance, provider or not. */
export const ActionsSwapTheImageForOneInstance: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <Image {...args} imageAs={FrameworkImage} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img")).toHaveAttribute(
      "data-framework",
    );
  },
};

/** A dead URL shows the fallback frame, never the browser's broken-image icon. */
export const StatesBrokenImageShowsTheFallback: Story = {
  tags: ["behavior", "!autodocs"],
  args: { src: "https://example.invalid/missing.jpg" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("img", { hidden: true }),
    ).toBeVisible();
  },
};

/** With no `aspect` and no picture to set the height, the fallback still takes a picture's shape. */
export const StatesFallbackKeepsAPictureShape: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <Image {...args} src="" wrapperClassName="w-64" />
      <Image
        {...args}
        src=""
        width={400}
        height={400}
        wrapperClassName="w-64"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [plain, sized] = [
      ...canvasElement.querySelectorAll('[data-slot="image-frame"]'),
    ].map((frame) => frame.getBoundingClientRect());
    await expect(plain!.width / plain!.height).toBeCloseTo(16 / 9, 1);
    /* `width` and `height` say what shape the missing picture had. */
    await expect(sized!.width / sized!.height).toBeCloseTo(1, 1);
  },
};

/** A new `src` after a failed one shows the new picture, not the old fallback. */
export const StatesNewSourceReplacesABrokenOne: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <SwapSource {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-slot="image-fallback"]'),
      ).not.toBeNull(),
    );
    await expect(canvasElement.querySelector('[data-slot="image"]')).toBeNull();
    await userEvent.click(canvas.getByRole("button"));
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-slot="image"]')).not.toBeNull(),
    );
    await expect(
      canvasElement.querySelector('[data-slot="image-fallback"]'),
    ).toBeNull();
  },
};

/** With no `loading` set, the image is marked to load lazily. */
export const StatesLoadsLazilyByDefault: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const img = canvas.getByAltText("Abstract landscape");
    await expect(img).toHaveAttribute("loading", "lazy");
  },
};

/** `loading="eager"` reaches the image, so the browser loads it at once. */
export const StatesLoadsAtOnceWhenEager: Story = {
  ...Eager,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByAltText("Abstract landscape")).toHaveAttribute(
      "loading",
      "eager",
    );
  },
};

/** A fill-mode image stays inside the frame, because the frame is positioned. */
export const LayoutFillModeStaysInTheFrame: Story = {
  tags: ["behavior", "!autodocs"],
  args: { wrapperClassName: "w-48", aspect: "square" },
  render: (args) => (
    <div className="p-8">
      <Image {...args} imageAs={FillImage} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole("img");
    const frame = image.parentElement as HTMLElement;
    const inner = image.getBoundingClientRect();
    const outer = frame.getBoundingClientRect();
    await expect(inner.width).toBeCloseTo(outer.width);
    await expect(inner.top).toBeCloseTo(outer.top);
  },
};
