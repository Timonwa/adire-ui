import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { EmptyState } from "@/ui/composites/empty-state";
import { Lightbox } from "@/ui/composites/lightbox";
import {
  type Photo,
  PHOTO_GRID_LAYOUTS,
  PHOTO_GRID_RADII,
  PhotoGrid,
} from "@/ui/composites/photo-grid";
import { cn } from "@/lib/utils/cn";
import { GAPS } from "@/lib/utils/scales";

const CheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-3"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const TrashIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-3.5"
  >
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
  </svg>
);

/* Inline SVG data URLs: a story should not depend on a network, and these carry
   real proportions so the justified rows do what they do in production. */
const swatch = (w: number, h: number, hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 45% 62%)"/></svg>`,
  )}`;

const PHOTOS: Photo[] = [
  {
    src: swatch(1600, 1000, 20),
    alt: "Indigo vat, wide",
    width: 1600,
    height: 1000,
  },
  {
    src: swatch(900, 1200, 200),
    alt: "Cloth drying, tall",
    width: 900,
    height: 1200,
  },
  {
    src: swatch(1200, 1200, 140),
    alt: "Folded wrapper",
    width: 1200,
    height: 1200,
  },
  {
    src: swatch(1800, 900, 300),
    alt: "Workshop bench",
    width: 1800,
    height: 900,
  },
  {
    src: swatch(1000, 1400, 40),
    alt: "Tied resist pattern",
    width: 1000,
    height: 1400,
  },
  {
    src: swatch(1500, 1100, 260),
    alt: "Stamped motif",
    width: 1500,
    height: 1100,
  },
  { src: swatch(1300, 800, 90), alt: "Dye trays", width: 1300, height: 800 },
];

const meta = {
  title: "Composites/Display/PhotoGrid",
  component: PhotoGrid,
  args: {
    photos: PHOTOS,
    label: "Adire workshop",
    rowHeight: 180,
    gap: "sm",
    radius: "md",
  },
  argTypes: {
    photos: { control: false, description: "The photos, in order" },
    layout: {
      control: "inline-radio",
      options: [...PHOTO_GRID_LAYOUTS],
      description: "Rows that fill the width, equal columns, or a masonry wall",
    },
    columns: {
      control: "number",
      description: "How many columns `columns` and `masonry` use",
    },
    label: {
      control: "text",
      description: "The gallery region's accessible name",
    },
    rowHeight: {
      control: "number",
      description: "The height each row aims for, in pixels",
    },
    gap: {
      control: "inline-radio",
      options: [...GAPS],
      description: "The space between photos",
    },
    radius: {
      control: "select",
      options: [...PHOTO_GRID_RADII],
      description: "The corners of each photo",
    },
    onPhotoClick: {
      control: false,
      description:
        "Makes each photo a button, called with its index when pressed",
    },
    renderOverlay: {
      control: false,
      description: "Your own controls over each photo",
    },
    loading: {
      control: "boolean",
      description: "Shows a skeleton in the same rows, for a first load",
    },
    busy: {
      control: "boolean",
      description: "Dims and blocks the photos while new ones load",
    },
    busyLabel: {
      control: "text",
      description: "Announced while busy",
    },
    empty: {
      control: false,
      description: "What shows when there are no photos",
    },
    breakpoints: {
      control: false,
      description: "The container widths to lay the rows out at on the server",
    },
    labels: {
      control: false,
      description: "The grid's words, to replace its English defaults",
    },
  },
  parameters: { layout: "padded" },
  /* Text, not a viewer: the grid ships none, and a story implying otherwise would
	   teach the wrong thing. */
  render: function Render(args) {
    const [opened, setOpened] = useState<number>();
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        {args.onPhotoClick && (
          <p className="text-muted text-sm">
            {opened === undefined
              ? "Click a photo"
              : `Clicked ${args.photos[opened]?.alt}`}
          </p>
        )}
        <PhotoGrid
          {...args}
          onPhotoClick={
            args.onPhotoClick &&
            ((index) => {
              setOpened(index);
              args.onPhotoClick?.(index);
            })
          }
        />
      </div>
    );
  },
} satisfies Meta<typeof PhotoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each row's height is computed so the row fills the width; nothing is cropped. */
export const Default: Story = {};

/** Taller rows show fewer, larger photos per row. */
export const TallerRows: Story = {
  args: { rowHeight: 260 },
};

/** No gap and no rounding, for a mosaic that reads as one surface. */
export const TightGap: Story = {
  args: { gap: "none", radius: "none" },
};

/** Captions surface on hover and on keyboard focus, over a scrim. */
export const WithCaptions: Story = {
  args: {
    onPhotoClick: fn(),
    photos: PHOTOS.map((photo) => ({ ...photo, caption: photo.alt })),
  },
};

/** Each tile is a button reporting its index; what that means is the caller's. */
export const ClickingReportsTheIndex: Story = {
  args: { onPhotoClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Folded wrapper" }),
    );
    await expect(args.onPhotoClick).toHaveBeenCalledWith(2);
    await expect(canvas.getByText("Clicked Folded wrapper")).toBeVisible();
  },
};

/** One photo still lays out as a row rather than stretching to fill the width. */
export const SinglePhoto: Story = {
  args: { photos: PHOTOS.slice(0, 1) },
};

/** Bones in the same justified rows, so nothing shifts when the photos arrive. */
export const Loading: Story = { args: { loading: true } };

/**
 * Refetching, where `loading` is a first load. The photos stay where they are,
 * dimmed and inert: swapping a measured grid for bones and back is what makes
 * an album jump on every filter.
 */
export const Busy: Story = {
  args: { busy: true, busyLabel: "Updating the album" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Still rendered, unlike `loading` — that is the whole difference. */
    await expect(canvas.getAllByRole("img").length).toBeGreaterThan(0);
  },
};

/** `columns` lays the photos in columns of equal width, filled in order. */
export const Columns: Story = {
  args: { layout: "columns", columns: 3 },
};

/** `masonry` fills the shortest column first, for photos of very different heights. */
export const Masonry: Story = {
  args: { layout: "masonry", columns: 3 },
};

/** With no photos and no `empty`, the grid shows its own empty state in the same named region. */
export const EmptyByDefault: Story = {
  args: { photos: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Adire workshop" });
    await expect(within(region).getByText("No photos yet")).toBeVisible();
  },
};

/** Nothing to show: your own empty state stands in for the rows. */
export const Empty: Story = {
  args: {
    photos: [],
    empty: (
      <EmptyState
        title="No photos yet"
        description="Upload the first one to start the gallery."
      />
    ),
  },
};

/** A locked tile dims; `overlayVisible` keeps its reason on screen without a hover. */
export const LockedTile: Story = {
  args: {
    onPhotoClick: fn(),
    photos: PHOTOS.map((photo, index) =>
      index === 1 ? { ...photo, disabled: true, overlayVisible: true } : photo,
    ),
    renderOverlay: (photo) =>
      photo.disabled ? (
        <span className="absolute inset-x-0 bottom-0 bg-media-scrim p-2 text-center text-on-media text-xs">
          Working…
        </span>
      ) : null,
  },
};

/** Clicking a tile ticks it, and `renderOverlay` carries the rest of its controls. */
export const SelectableWithActions: Story = {
  args: { onPhotoClick: fn() },
  render: function Render(args) {
    const [selected, setSelected] = useState<string[]>([]);
    const [removed, setRemoved] = useState<string[]>([]);
    const photos = PHOTOS.filter((photo) => !removed.includes(photo.src)).map(
      (photo) => ({ ...photo, overlayVisible: selected.includes(photo.src) }),
    );
    const toggle = (src: string) =>
      setSelected((current) =>
        current.includes(src)
          ? current.filter((item) => item !== src)
          : [...current, src],
      );

    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <p className="text-muted text-sm">
          {selected.length === 0
            ? "Nothing selected"
            : `${selected.length} selected`}
        </p>
        <PhotoGrid
          {...args}
          photos={photos}
          onPhotoClick={(index) => {
            const photo = photos[index];
            if (photo) toggle(photo.src);
            args.onPhotoClick?.(index);
          }}
          renderOverlay={(photo) => {
            const isSelected = selected.includes(photo.src);
            return (
              <>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Select ${photo.alt}`}
                  onClick={() => toggle(photo.src)}
                  className={cn(
                    "pointer-events-auto absolute start-2 top-2 flex size-6 min-h-[24px] min-w-[24px] items-center justify-center rounded-xs border-2 border-on-media",
                    isSelected ? "bg-on-media text-heading" : "bg-media-scrim",
                  )}
                >
                  {isSelected && <CheckIcon />}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${photo.alt}`}
                  onClick={() =>
                    setRemoved((current) => [...current, photo.src])
                  }
                  className="pointer-events-auto absolute end-2 bottom-2 flex size-7 min-h-[24px] min-w-[24px] items-center justify-center rounded-xs bg-media-scrim text-on-media"
                >
                  <TrashIcon />
                </button>
              </>
            );
          }}
        />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // A control in the overlay wins the click, rather than the open button under it.
    await userEvent.click(
      canvas.getByRole("button", { name: "Select Folded wrapper" }),
    );
    await expect(canvas.getByText("1 selected")).toBeVisible();
    await expect(args.onPhotoClick).not.toHaveBeenCalled();

    // And the tile underneath is a target too, so the whole photo ticks.
    await userEvent.click(canvas.getByRole("button", { name: "Dye trays" }));
    await expect(args.onPhotoClick).toHaveBeenCalledWith(6);
    await expect(canvas.getByText("2 selected")).toBeVisible();
  },
};

/** The grid ships no viewer; this is what pairing it with Lightbox looks like. */
export const PairedWithALightbox: Story = {
  args: { onPhotoClick: fn() },
  /* Loads the viewer's code before the click, so a busy full run doesn't spend the
     test's time on the lazy import. */
  beforeEach: async () => {
    await import("@/ui/composites/lightbox-shared");
  },
  render: function Render(args) {
    const [opened, setOpened] = useState<number>();
    return (
      <>
        <PhotoGrid
          {...args}
          onPhotoClick={(index) => {
            setOpened(index);
            args.onPhotoClick?.(index);
          }}
        />
        <Lightbox
          photos={PHOTOS}
          open={opened !== undefined}
          index={opened}
          onIndexChange={setOpened}
          onOpenChange={() => setOpened(undefined)}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dye trays" }));
    /* The viewer loads lazily on first open, which under a busy test run can take
		   longer than waitFor's one-second default. */
    await waitFor(
      () => expect(document.querySelector(".yarl__container")).toBeTruthy(),
      { timeout: 5000 },
    );
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A named region rather than a list: the rows are a layout, not an ordered set, and
 * each photo carries its own alt text. The name is what a screen reader offers when
 * skipping between regions of the page.
 */
export const NamedGalleryRegion: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const gallery = canvas.getByRole("region", { name: "Adire workshop" });
    await expect(
      within(gallery).getAllByRole("img", { hidden: true }),
    ).toHaveLength(PHOTOS.length);
    await expect(canvas.getByAltText("Cloth drying, tall")).toBeVisible();
  },
};

/** An overlay control is the tile button's sibling, so both are reachable by Tab. */
export const OverlayControlsAreReachable: Story = {
  args: {
    onPhotoClick: fn(),
    photos: PHOTOS.slice(0, 1),
    renderOverlay: (photo) => (
      <button
        type="button"
        aria-label={`Remove ${photo.alt}`}
        className="pointer-events-auto absolute end-2 bottom-2 flex size-7 min-h-[24px] min-w-[24px] items-center justify-center bg-media-scrim text-on-media"
      >
        <TrashIcon />
      </button>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Indigo vat, wide" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Remove Indigo vat, wide" }),
    ).toHaveFocus();
  },
};

/** Clickable tiles are real buttons: walkable by Tab, fired by Enter. */
export const KeyboardActivatesATile: Story = {
  args: { onPhotoClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const first = canvas.getByRole("button", { name: "Indigo vat, wide" });
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPhotoClick).toHaveBeenCalledWith(0);
  },
};

/**
 * A photo with no alt text still opens from a named button: its place in the gallery
 * names it, so a screen reader never meets a button called nothing.
 */
export const UntitledPhotosStillHaveNames: Story = {
  args: {
    onPhotoClick: fn(),
    photos: PHOTOS.slice(0, 3).map((photo) => ({ ...photo, alt: "" })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Open photo 2 of 3" }),
    ).toBeVisible();
  },
};

/**
 * A tile's button holds its image, so the alt text is the button's name and is read
 * once, not as an image and then again as the button.
 */
export const TileIsNamedOnce: Story = {
  args: { onPhotoClick: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tile = canvas.getByRole("button", { name: "Dye trays" });
    await expect(tile).not.toHaveAttribute("aria-label");
    await expect(within(tile).getByRole("img")).toHaveAttribute(
      "alt",
      "Dye trays",
    );
  },
};

/** The focus ring sits inside the tile's edge, where the tile's clipping can't cut it off. */
export const FocusShowsInsideTheTile: Story = {
  args: { onPhotoClick: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const tile = canvas.getByRole("button", { name: "Indigo vat, wide" });
    await expect(tile).toHaveFocus();
    const ring = getComputedStyle(tile);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(
      -parseFloat(ring.outlineWidth),
    );
  },
};

/**
 * With nothing on a tile to focus, its caption shows from the start: a keyboard can't
 * hover, so a caption that waits for hover would never be seen without a mouse.
 */
export const CaptionsShowWithoutAPointer: Story = {
  args: {
    photos: PHOTOS.map((photo) => ({ ...photo, caption: photo.alt })),
  },
  play: async ({ canvasElement }) => {
    const caption = canvasElement.querySelector<HTMLElement>(
      '[data-slot="photo-grid-caption"]',
    );
    if (!caption) throw new Error("No caption");
    await expect(getComputedStyle(caption).opacity).toBe("1");
  },
};

/** While `loading`, the named region stays, says it's busy and announces the wait. */
export const LoadingKeepsTheRegion: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Adire workshop" });
    await expect(region).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading photos…",
    );
  },
};

/** `spinner` reaches the busy layer, not the region, so `spinner={false}` drops the spinner. */
export const BusyPropsReachTheLayer: Story = {
  args: { busy: true, spinner: false },
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole("region", {
      name: "Adire workshop",
    });
    await expect(region).not.toHaveAttribute("spinner");
    await expect(
      canvasElement.querySelector('[data-slot="spinner"]'),
    ).toBeNull();
  },
};

/** In right-to-left the first photo sits at the right end of the first row. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first, second] = Array.from(
      canvasElement.querySelectorAll('[data-slot="photo-grid-item"]'),
      (item) => item.getBoundingClientRect(),
    );
    if (!first || !second) throw new Error("Two photos expected");
    await expect(first.top).toBeCloseTo(second.top, 0);
    await expect(first.left).toBeGreaterThan(second.right - 1);
  },
};
