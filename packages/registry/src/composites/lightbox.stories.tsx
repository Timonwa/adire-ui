import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Lightbox, type LightboxPhoto } from "@/ui/composites/lightbox";
import { PhotoGrid } from "@/ui/composites/photo-grid";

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
  title: "Composites/Overlay/Lightbox",
  component: Lightbox,
  args: {
    photos: PHOTOS,
    thumbnails: false,
    zoom: true,
    counter: true,
    open: false,
    onOpenChange: () => {},
  },
  argTypes: {
    photos: { control: false, description: "The photos to step through" },
    open: {
      control: false,
      description: "Whether the viewer is open, set from your own state",
    },
    index: {
      control: false,
      description:
        "The index of the photo on screen, such as the one clicked in a grid",
    },
    onIndexChange: {
      control: false,
      description: "Called with the new index when the reader moves",
    },
    onOpenChange: {
      control: false,
      description: "Called with `false` when the reader closes the viewer",
    },
    thumbnails: {
      control: "boolean",
      description: "Shows a strip of thumbnails along the bottom",
    },
    zoom: {
      control: "boolean",
      description:
        "Lets the reader zoom with a pinch, the wheel or a double-click",
    },
    counter: {
      control: "boolean",
      description: "Shows the photo's position, such as 3 of 12",
    },
    labels: {
      control: false,
      description: "The viewer's words, to replace its English defaults",
    },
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
          open={index !== undefined}
          index={index}
          onIndexChange={setIndex}
          onOpenChange={() => setIndex(undefined)}
        />
      </div>
    );
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Opens on the photo at `index`, which lets a grid open straight onto the photo that was
 * clicked rather than always onto the first.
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

/** Every word the viewer says can be replaced, for a UI that isn't in English. */
export const CustomWording: Story = {
  args: {
    labels: {
      previous: "Précédente",
      next: "Suivante",
      close: "Fermer",
      lightbox: "Visionneuse",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cloth drying" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    const inViewer = within(viewer);
    await expect(
      inViewer.getByRole("button", { name: "Précédente" }),
    ).toBeInTheDocument();
    await expect(
      inViewer.getByRole("button", { name: "Suivante" }),
    ).toBeInTheDocument();
    await expect(
      inViewer.getByRole("button", { name: "Fermer" }),
    ).toBeInTheDocument();
    await expect(inViewer.queryByRole("button", { name: "Next" })).toBeNull();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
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

/** Arrow keys move through the set, in reading order. */
export const KeyboardMovesThroughTheSet: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Indigo vat" }));
    await waitFor(
      () =>
        expect(document.querySelector(".yarl__container")).toBeInTheDocument(),
      FIRST_OPEN,
    );
    /* Toward the end of the set: Left in right-to-left. */
    const isRightToLeft = document.documentElement.dir === "rtl";
    await userEvent.keyboard(isRightToLeft ? "{ArrowLeft}" : "{ArrowRight}");
    await waitFor(async () =>
      expect(
        document.querySelector('.yarl__slide_current img[alt="Cloth drying"]'),
      ).toBeInTheDocument(),
    );
  },
};

/** In right-to-left ArrowLeft goes to the next photo, and Next sits on the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Indigo vat" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    const middle = (name: string) => {
      const box = within(viewer)
        .getByRole("button", { name })
        .getBoundingClientRect();
      return box.left + box.width / 2;
    };
    await expect(middle("Next")).toBeLessThan(middle("Previous"));
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(
        document.querySelector('.yarl__slide_current img[alt="Cloth drying"]'),
      ).toBeInTheDocument(),
    );
  },
};
