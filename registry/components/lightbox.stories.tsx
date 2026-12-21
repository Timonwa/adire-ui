import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Lightbox, type LightboxPhoto } from "@/ui/components/lightbox";
import { PhotoGrid } from "@/ui/components/photo-grid";

const swatch = (w: number, h: number, hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 45% 62%)"/></svg>`,
  )}`;

const PHOTOS: LightboxPhoto[] = [
  { src: swatch(1600, 1000, 20), alt: "Indigo vat", width: 1600, height: 1000 },
  {
    src: swatch(900, 1200, 200),
    alt: "Cloth drying",
    width: 900,
    height: 1200,
  },
  {
    src: swatch(1200, 1200, 140),
    alt: "Folded wrapper",
    width: 1200,
    height: 1200,
  },
];

/* The viewer loads lazily on first open, which under a busy test run can take longer than
   waitFor's one-second default; later waits in a story don't need this. */
const FIRST_OPEN = { timeout: 5000 };

const meta = {
  title: "Components/Overlay/Lightbox",
  component: Lightbox,
  args: {
    photos: PHOTOS,
    thumbnails: false,
    zoom: true,
    counter: true,
    onClose: () => {},
  },
  argTypes: {
    photos: { control: false },
    index: { control: false, description: "Undefined when closed" },
    onIndexChange: { control: false },
    onClose: { control: false },
    thumbnails: { control: "boolean" },
    zoom: { control: "boolean" },
    counter: { control: "boolean" },
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [index, setIndex] = useState<number>();
    return (
      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          /* A definite width with a cap, not a percentage: the album measures its
					   container, and a percentage against a shrink-to-fit parent resolves to
					   zero — which draws no gallery at all. max-width keeps it responsive. */
          width: "34rem",
          maxWidth: "100%",
        }}
      >
        <PhotoGrid
          photos={PHOTOS.map((photo) => ({
            src: photo.src,
            alt: photo.alt,
            width: photo.width ?? 1,
            height: photo.height ?? 1,
          }))}
          label="Adire workshop"
          rowHeight={120}
          onPhotoClick={setIndex}
        />
        <Lightbox
          {...args}
          index={index}
          onIndexChange={setIndex}
          onClose={() => setIndex(undefined)}
        />
      </div>
    );
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Driven by index, not a boolean, which is what lets a grid open straight onto the
 * photo that was clicked rather than always onto the first.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cloth drying" }));
    await waitFor(
      () =>
        expect(document.querySelector(".yarl__container")).toBeInTheDocument(),
      FIRST_OPEN,
    );
  },
};

/** A strip of thumbnails, for a set worth browsing rather than stepping through. */
export const WithThumbnails: Story = {
  args: { thumbnails: true },
};

/** Zoom off, for photos that carry no detail worth magnifying. */
export const WithoutZoom: Story = {
  args: { zoom: false },
};

/** Without the counter, for a set small enough that position is obvious. */
export const WithoutCounter: Story = {
  args: { counter: false },
};

/** Captions ride under the picture. */
export const WithCaptions: Story = {
  args: {
    photos: PHOTOS.map((photo, index) => ({
      ...photo,
      caption: `Plate ${index + 1} — ${photo.alt}`,
    })),
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Opening reports the index it opened on, so the caller stays the source of truth. */
export const OpensOnThePhotoThatWasClicked: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Folded wrapper" }),
    );
    /* The slide announced is the one that was chosen, not the first of the set. */
    await waitFor(
      async () =>
        expect(
          document.querySelector(
            '.yarl__slide_current img[alt="Folded wrapper"]',
          ),
        ).toBeInTheDocument(),
      FIRST_OPEN,
    );
  },
};

/** Arrow keys move through the set. */
export const KeyboardMovesThroughTheSet: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Indigo vat" }));
    await waitFor(
      () =>
        expect(document.querySelector(".yarl__container")).toBeInTheDocument(),
      FIRST_OPEN,
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(async () =>
      expect(
        document.querySelector('.yarl__slide_current img[alt="Cloth drying"]'),
      ).toBeInTheDocument(),
    );
  },
};
