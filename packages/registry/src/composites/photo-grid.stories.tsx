import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "@/ui/base/icon-button";
import { EmptyState } from "@/ui/composites/empty-state";
import { Lightbox } from "@/ui/composites/lightbox";
import {
  type Photo,
  PHOTO_GRID_LAYOUTS,
  PHOTO_GRID_RADII,
  PhotoGrid,
} from "@/ui/composites/photo-grid";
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
    alt: "Indigo pot, wide",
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
} satisfies Meta<typeof PhotoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Photos in rows that fill the width. Each row takes the height that fits, so no photo
 * is cropped.
 */
export const Default: Story = {};

/** The corners of each photo, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {PHOTO_GRID_RADII.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <PhotoGrid
            {...args}
            radius={radius}
            label={`Adire workshop, ${radius}`}
            photos={PHOTOS.slice(0, 3)}
          />
        </div>
      ))}
    </div>
  ),
};

/** The space between photos. */
export const Gaps: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {GAPS.map((gap) => (
        <div key={gap} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{gap}</p>
          <PhotoGrid
            {...args}
            gap={gap}
            label={`Adire workshop, ${gap}`}
            photos={PHOTOS.slice(0, 3)}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Rows that fill the width, columns filled in order, or `masonry`, which fills the
 * shortest column first.
 */
export const Layouts: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {PHOTO_GRID_LAYOUTS.map((layout) => (
        <div key={layout} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{layout}</p>
          <PhotoGrid
            {...args}
            layout={layout}
            label={`Adire workshop, ${layout}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `columns` sets how many columns `columns` and `masonry` use, whatever the width. Without it, the grid picks by its width. */
export const CustomColumns: Story = {
  args: { layout: "masonry" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {[2, 3, 4].map((columns) => (
        <div key={columns} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{columns}</p>
          <PhotoGrid
            {...args}
            columns={columns}
            label={`Adire workshop, ${columns} columns`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `rowHeight` sets how tall the rows aim to be, so a larger one puts fewer and larger photos in each. */
export const CustomRowHeight: Story = {
  args: { rowHeight: 260 },
};

/** Each photo's caption shows over it on hover and on keyboard focus. */
export const WithCaptions: Story = {
  args: {
    onPhotoClick: fn(),
    photos: PHOTOS.map((photo) => ({ ...photo, caption: photo.alt })),
  },
};

/** One photo keeps its shape instead of stretching across the page. */
export const SinglePhoto: Story = {
  args: { photos: PHOTOS.slice(0, 1) },
};

/** A `disabled` photo is dimmed and can't be opened, and `overlayVisible` keeps the reason on it. */
export const WithALockedPhoto: Story = {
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

/** The first load: gray shapes in the same rows. */
export const Loading: Story = {
  args: { loading: true },
};

/** New photos on their way: the ones here stay in place, dimmed, until they arrive. */
export const Busy: Story = {
  args: { busy: true, busyLabel: "Updating the album" },
};

/** Nothing to show. */
export const Empty: Story = {
  args: { photos: [] },
};

/** `empty` takes the place of the line that says there's nothing. */
export const WithYourOwnEmptyState: Story = {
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

/** With `onPhotoClick`, each photo is a button that tells your app which one was pressed. */
export const OpeningAPhoto: Story = {
  args: { onPhotoClick: fn() },
  render: function Render(args) {
    const [opened, setOpened] = useState<number>();
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <p className="text-muted text-sm">
          {opened === undefined
            ? "Click a photo"
            : `Clicked ${args.photos[opened]?.alt}`}
        </p>
        <PhotoGrid
          {...args}
          onPhotoClick={(index) => {
            setOpened(index);
            args.onPhotoClick?.(index);
          }}
        />
      </div>
    );
  },
};

/** `renderOverlay` puts your own controls on each photo, here a tick and a remove button. */
export const SelectingPhotos: Story = {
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
                <IconButton
                  label={`Select ${photo.alt}`}
                  variant="solid"
                  tone={isSelected ? "primary" : "neutral"}
                  size="xs"
                  pressed={isSelected}
                  onClick={() => toggle(photo.src)}
                  className="pointer-events-auto absolute start-2 top-2 border-2 border-on-media after:hidden"
                >
                  {isSelected && <CheckIcon />}
                </IconButton>
                <IconButton
                  label={`Remove ${photo.alt}`}
                  variant="solid"
                  size="xs"
                  onClick={() =>
                    setRemoved((current) => [...current, photo.src])
                  }
                  className="pointer-events-auto absolute end-2 bottom-2"
                >
                  <TrashIcon />
                </IconButton>
              </>
            );
          }}
        />
      </div>
    );
  },
};

/** A Lightbox beside the grid opens the photo that was pressed. */
export const WithALightbox: Story = {
  args: { onPhotoClick: fn() },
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
};

/** `className` on the component reaches the photos inside it, here for a gradient frame around each one. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=photo-grid-item]:bg-linear-to-br **:data-[slot=photo-grid-item]:from-violet-600 **:data-[slot=photo-grid-item]:to-fuchsia-600 **:data-[slot=photo-grid-item]:p-1.5 **:data-[slot=photo-grid-image]:rounded-sm",
  },
};

/**
 * A named region rather than a list: the rows are a layout, not an ordered set, and
 * each photo carries its own alt text. The name is what a screen reader offers when
 * skipping between regions of the page.
 */
export const NamesTheGallery: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const gallery = canvas.getByRole("region", { name: "Adire workshop" });
    await expect(
      within(gallery).getAllByRole("img", { hidden: true }),
    ).toHaveLength(PHOTOS.length);
    await expect(canvas.getByAltText("Cloth drying, tall")).toBeVisible();
  },
};

/**
 * A photo with no alt text still opens from a named button: its place in the gallery
 * names it, so a screen reader never meets a button called nothing.
 */
export const NamesAPhotoWithNoAltText: Story = {
  tags: ["behavior", "!autodocs"],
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
export const NamesEachPhotoOnce: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Pressing a photo tells the app which one it was. */
export const ActionsPressingAPhotoReportsIt: Story = {
  ...OpeningAPhoto,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Folded wrapper" }),
    );
    await expect(args.onPhotoClick).toHaveBeenCalledWith(2);
    await expect(canvas.getByText("Clicked Folded wrapper")).toBeVisible();
  },
};

/** A control on the photo takes its own press, so the photo isn't reported. A press on the photo itself is. */
export const ActionsOverlayControlWinsThePress: Story = {
  ...SelectingPhotos,
  tags: ["behavior", "!autodocs"],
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

/** Pressing a photo opens the Lightbox. */
export const ActionsAPhotoOpensTheLightbox: Story = {
  ...WithALightbox,
  tags: ["behavior", "!autodocs"],
  /* Loads the viewer's code before the click, so a busy full run doesn't spend the
     test's time on the lazy import. */
  beforeEach: async () => {
    await import("@/ui/composites/lightbox-shared");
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

/** Clickable tiles are real buttons: walkable by Tab, fired by Enter. */
export const KeyboardOpensAPhoto: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onPhotoClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const first = canvas.getByRole("button", { name: "Indigo pot, wide" });
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPhotoClick).toHaveBeenCalledWith(0);
  },
};

/** An overlay control is the tile button's sibling, so both are reachable by Tab. */
export const KeyboardReachesTheOverlaysControls: Story = {
  tags: ["behavior", "!autodocs"],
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
      canvas.getByRole("button", { name: "Indigo pot, wide" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Remove Indigo pot, wide" }),
    ).toHaveFocus();
  },
};

/** The focus ring sits inside the tile's edge, where the tile's clipping can't cut it off. */
export const FocusShowsInsideTheTile: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onPhotoClick: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const tile = canvas.getByRole("button", { name: "Indigo pot, wide" });
    await expect(tile).toHaveFocus();
    const ring = getComputedStyle(tile);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(
      -parseFloat(ring.outlineWidth),
    );
  },
};

/** While `loading`, the named region stays, says it's busy and announces the wait. */
export const StatesLoadingKeepsTheRegion: Story = {
  tags: ["behavior", "!autodocs"],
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
export const StatesBusyPropsReachTheLayer: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * With nothing on a tile to focus, its caption shows from the start: a keyboard can't
 * hover, so a caption that waits for hover would never be seen without a mouse.
 */
export const StatesCaptionsShowWithoutAPointer: Story = {
  tags: ["behavior", "!autodocs"],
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

/** While new photos are on their way, the ones here stay. */
export const StatesBusyKeepsThePhotos: Story = {
  ...Busy,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Still rendered, unlike `loading` — that is the whole difference. */
    await expect(canvas.getAllByRole("img").length).toBeGreaterThan(0);
  },
};

/** With no photos, the named region says there are none. */
export const StatesEmptySaysSo: Story = {
  ...Empty,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Adire workshop" });
    await expect(within(region).getByText("No photos yet")).toBeVisible();
  },
};

/** In right-to-left the first photo sits at the right end of the first row. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
