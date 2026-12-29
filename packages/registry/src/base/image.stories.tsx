import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { useState, type ComponentProps } from "react";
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
    aspect: "video",
    fit: "cover",
    radius: "lg",
    shimmer: true,
    wrapperClassName: "w-80",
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

/**
 * Lazy by default, in a frame that holds its aspect so the page does not jump when the
 * file arrives.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const img = canvas.getByAltText("Abstract landscape");
    await expect(img).toHaveAttribute("loading", "lazy");
  },
};

/**
 * Eager, for the one image above the fold. Lazy is right for everything else, but
 * lazy-loading the hero delays the largest paint the page is measured on.
 */
export const Eager: Story = {
  args: { loading: "eager" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByAltText("Abstract landscape")).toHaveAttribute(
      "loading",
      "eager",
    );
  },
};

/** Every frame shape. */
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
        <figure key={aspect} style={{ margin: 0 }}>
          <Image {...args} aspect={aspect} wrapperClassName="w-48" />
          <figcaption style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
            {aspect}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** Custom ratios: any `"<width>/<height>"` string, checked by TypeScript. */
export const CustomAspect: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {(["4/3", "2/1", "1/2", "5/4"] as const).map((aspect) => (
        <figure key={aspect} style={{ margin: 0 }}>
          <Image {...args} aspect={aspect} wrapperClassName="w-40" />
          <figcaption style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
            {aspect}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** Every object-fit behavior in the same frame. */
export const Fits: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {(["cover", "contain", "fill", "none", "scale-down"] as const).map(
        (fit) => (
          <figure key={fit} style={{ margin: 0 }}>
            <Image
              {...args}
              fit={fit}
              aspect="square"
              wrapperClassName="w-40 bg-bg-subtle"
            />
            <figcaption style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
              {fit}
            </figcaption>
          </figure>
        ),
      )}
    </div>
  ),
};

/**
 * Rounding is clipped on the frame, not the file, so the image can be swapped without
 * re-cutting it.
 */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Image
          {...args}
          key={radius}
          radius={radius}
          aspect="square"
          wrapperClassName="w-24"
        />
      ))}
    </div>
  ),
};

/** Custom fallback content. */
export const CustomFallback: Story = {
  args: {
    src: "",
    fallback: (
      <span
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--color-accent-soft)",
          color: "var(--color-accent-strong)",
          fontWeight: 600,
        }}
      >
        No cover yet
      </span>
    ),
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A dead URL shows the fallback frame, never the browser's broken-image icon. */
export const BrokenImageFallsBack: Story = {
  args: { src: "https://example.invalid/missing.jpg" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("img", { hidden: true }),
    ).toBeVisible();
  },
};

/* A file the browser can't decode: it fails without touching the network. */
const BROKEN_SRC = "data:image/png;base64,AAAA";

function SwapSource(props: ComponentProps<typeof Image>) {
  const [src, setSrc] = useState(BROKEN_SRC);
  return (
    <div className="flex flex-col items-start gap-3">
      <Image {...props} src={src} />
      <button type="button" onClick={() => setSrc(DEMO_SRC)}>
        Load another file
      </button>
    </div>
  );
}

/** A new `src` after a failed one shows the new picture, not the old fallback. */
export const NewSourceAfterAFailure: Story = {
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

/** Your `onLoad` runs, and Image's own still clears the shimmer. */
export const YourHandlersRunToo: Story = {
  args: { onLoad: fn(), loading: "eager" },
  play: async ({ canvasElement, args }) => {
    await waitFor(() => expect(args.onLoad).toHaveBeenCalled());
    const frame = canvasElement.querySelector('[data-slot="image-frame"]');
    await waitFor(() => expect(frame).not.toHaveClass("skeleton"));
  },
};

/* Stands in for a framework's image component: it marks what it renders. */
function FrameworkImage(props: ComponentProps<"img">) {
  return <img {...props} data-framework="" />;
}

/** Inside an ImageProvider, the picture renders through the app's image component. */
export const RendersThroughTheProvider: Story = {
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
export const OneInstanceOverrides: Story = {
  render: (args) => <Image {...args} imageAs={FrameworkImage} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img")).toHaveAttribute(
      "data-framework",
    );
  },
};

/* Like a framework image in fill mode: absolutely positioned against its parent. */
function FillImage(props: ComponentProps<"img">) {
  return <img {...props} className="absolute inset-0 size-full object-cover" />;
}

/** A fill-mode image stays inside the frame, because the frame is positioned. */
export const FillModeStaysInTheFrame: Story = {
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

/** In right to left a frame narrower than its row starts at the right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <div data-testid="row" style={{ width: "30rem" }}>
      <Image {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const row = canvas.getByTestId("row").getBoundingClientRect();
    const frame = canvasElement
      .querySelector('[data-slot="image-frame"]')!
      .getBoundingClientRect();
    await expect(frame.width).toBeLessThan(row.width);
    await expect(Math.abs(frame.right - row.right)).toBeLessThan(1);
  },
};
