"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import { RowsPhotoAlbum } from "react-photo-album";
import SSR from "react-photo-album/ssr";
import "react-photo-album/rows.css";
import { Skeleton } from "@/ui/base/skeleton";
import { BusyWrap, type BusyProps } from "@/ui/components/busy-shared";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING_INSET,
  GAP_PX,
  RADII,
  type Gap,
  type Radius,
} from "@/lib/utils/scales";

export type PhotoGridGap = Gap;

/* The rounding steps a tile accepts. `satisfies` checks each one is a real radius. */
export const PHOTO_GRID_RADII = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
] as const satisfies readonly Radius[];
export type PhotoGridRadius = (typeof PHOTO_GRID_RADII)[number];

export interface Photo {
  src: string;
  /** Required. Describe the picture; "" only for one that carries no meaning. */
  alt: string;
  /** Natural size. Required: the row partition is computed from the proportions. */
  width: number;
  height: number;
  /**
   * Shown over the foot of the tile: on hover and focus when the tile opens, and
   * always when it doesn't, since then nothing on it takes focus.
   */
  caption?: ReactNode;
  /** Wider sources for the browser to choose from. */
  srcSet?: { src: string; width: number; height: number }[];
  /**
   * Locks the tile: it cannot be opened, and it dims. The overlay still renders,
   * so the caller says why — a spinner, a badge, whatever the state is.
   */
  disabled?: boolean;
  /**
   * Holds this tile's chrome — its caption and its overlay — open when the pointer
   * is elsewhere, for a tile that stays marked. Otherwise both appear on hover and
   * on keyboard focus.
   */
  overlayVisible?: boolean;
}

export interface PhotoGridLabels {
  /** Names a photo's button when the photo has no alt text. Positions count from 1. */
  openPhoto: (position: number, total: number) => string;
}

const DEFAULT_BREAKPOINTS = [360, 600, 900, 1200] as const;

const DEFAULT_LABELS: PhotoGridLabels = {
  openPhoto: (position, total) => `Open photo ${position} of ${total}`,
};

export interface PhotoGridProps
  extends Omit<ComponentProps<"div">, "children">, BusyProps {
  photos: Photo[];
  /** Accessible name for the gallery region — say what the pictures are. */
  label: string;
  /**
   * Target height for a row. Rows vary around it: the partition trades height for
   * a flush edge, which is what keeps photos from being cropped.
   */
  rowHeight?: number;
  gap?: PhotoGridGap;
  radius?: PhotoGridRadius;
  /** Makes each tile a button reporting its index — wire it to Lightbox yourself. */
  onPhotoClick?: (index: number) => void;
  /**
   * A layer over each tile for your own controls. It ignores pointer events so the
   * tile stays openable; an interactive child opts back in with `pointer-events-auto`.
   * Shown on hover and on focus over a scrim; `overlayVisible` holds it open. Give
   * each control a hit area of at least 24px (2.5.8): the tile under it is a target too.
   */
  renderOverlay?: (photo: Photo, index: number) => ReactNode;
  /** Bones in the same justified rows. */
  loading?: boolean;
  /** Stands in for the grid when there are no photos. */
  empty?: ReactNode;
  /**
   * Container widths to lay the rows out at on the server. Each gets its own layout,
   * shown by a media query until the browser measures the real width, so photos
   * don't pop into place on hydration.
   */
  breakpoints?: readonly number[];
  labels?: Partial<PhotoGridLabels>;
}

/* Keyboard focus as well as hover, so a control the Tab key reaches is one the reader
   can see — `:focus-visible`, not `:focus-within`, or a control clicked with the mouse
   holds the overlay open after the pointer has left. A coarse pointer cannot hover at
   all, so there the controls simply stay. */
function overlayReveal(photo: Photo): string {
  return photo.overlayVisible
    ? "opacity-100"
    : cn(
        "opacity-0 group-hover:opacity-100",
        "group-has-[:focus-visible]:opacity-100 pointer-coarse:opacity-100",
      );
}

/**
 * A gallery in justified rows: photos keep their own proportions, and each row's
 * height is computed so the row fills the width exactly.
 * Nothing is cropped — the height gives, not the picture.
 *
 * The partition comes from `react-photo-album`, which solves it properly. Doing it
 * in CSS alone means fixing every row to one height and cropping the difference,
 * which is a tiled grid wearing a gallery's clothes. This component adds what that
 * library leaves to you: the region's name, the tile's radius and captions,
 * keyboard-openable tiles, a per-tile slot for your own controls, and the tokens.
 *
 * It shows pictures and reports which one was opened. Viewing one full-screen is
 * Lightbox's job; a gallery that opens into one is the two of them together.
 *
 * Its parent needs a width of its own. The rows are laid out from the measured width,
 * so inside a parent sized by its content — an `inline-block`, or a centring flex row
 * with no width — it measures 0 and renders nothing. Give that parent a width.
 */
export function PhotoGrid({
  photos,
  label,
  rowHeight = 200,
  gap = "sm",
  radius = "md",
  onPhotoClick,
  renderOverlay,
  loading = false,
  busy = false,
  busyLabel,
  empty,
  breakpoints = DEFAULT_BREAKPOINTS,
  labels,
  className,
  ...props
}: PhotoGridProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  if (loading) {
    return (
      <PhotoGridSkeleton
        rowHeight={rowHeight}
        gap={gap}
        radius={radius}
        className={className}
      />
    );
  }

  if (photos.length === 0 && empty) {
    return (
      <section
        data-slot="photo-grid"
        aria-label={label}
        className={className}
        {...props}
      >
        {empty}
      </section>
    );
  }

  /* `busy` keeps the photos and dims them, where `loading` replaces them with
	   bones: a refetch that swaps a measured grid for a skeleton and back is
	   what makes an album jump on every filter. */
  return (
    <BusyWrap busy={busy} busyLabel={busyLabel}>
      <section
        data-slot="photo-grid"
        aria-label={label}
        className={className}
        {...props}
      >
        <SSR breakpoints={breakpoints}>
          <RowsPhotoAlbum
            photos={photos.map((photo) => ({
              ...photo,
              /* The library names this field `alt`, and treats "" as decorative
						   exactly as HTML does. */
              alt: photo.alt,
            }))}
            targetRowHeight={rowHeight}
            spacing={GAP_PX[gap]}
            /* One row is never made of a single stretched photo just to fill the
					   width; a short last row is better than a distorted one. */
            rowConstraints={{ singleRowMaxHeight: rowHeight * 1.5 }}
            render={{
              /* A picture with a caption and controls over it is a figure — and it has
						   to be a flow element either way, since a span may hold no div. */
              image: ({ alt, ...rest }, { photo, index }) => {
                const image = (
                  <img
                    {...rest}
                    data-slot="photo-grid-image"
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "size-full object-cover",
                      photo.disabled && "opacity-50",
                    )}
                  />
                );
                const isOpenable = Boolean(onPhotoClick) && !photo.disabled;
                return (
                  <figure
                    data-slot="photo-grid-item"
                    className={cn(
                      "group relative m-0 size-full overflow-hidden",
                      RADII[radius],
                    )}
                  >
                    {isOpenable ? (
                      /* The button holds the image, so the alt is its name and is read
                         once, not as an image and again as the button. A pointer, not a
                         zoom cursor: what `onPhotoClick` does is the caller's, and a
                         route change is as valid an answer as a viewer. The ring sits
                         inside, since the tile clips anything outside its edge. */
                      <button
                        type="button"
                        data-slot="photo-grid-trigger"
                        onClick={() => onPhotoClick?.(index)}
                        aria-label={
                          alt
                            ? undefined
                            : text.openPhoto(index + 1, photos.length)
                        }
                        className={cn(
                          "block size-full cursor-pointer",
                          FOCUS_RING_INSET,
                          RADII[radius],
                        )}
                      >
                        {image}
                      </button>
                    ) : (
                      image
                    )}
                    {photo.caption && (
                      <figcaption
                        data-slot="photo-grid-caption"
                        className={cn(
                          "pointer-events-none absolute inset-x-0 bottom-0 bg-media-scrim p-2 text-on-media text-xs",
                          "transition-opacity duration-fast",
                          /* Only a tile that takes focus can reveal it to the
                             keyboard; any other tile shows its caption (2.1.1). */
                          isOpenable ? overlayReveal(photo) : "opacity-100",
                        )}
                      >
                        {photo.caption}
                      </figcaption>
                    )}
                    {renderOverlay && (
                      <>
                        {/* The controls sit over a picture of unknown color, so they
										    get their own scrim rather than trusting it to be dark. */}
                        <div
                          aria-hidden="true"
                          data-slot="photo-grid-backdrop"
                          className={cn(
                            "pointer-events-none absolute inset-0 bg-gradient-to-t from-media-scrim to-transparent",
                            "transition-opacity duration-fast",
                            overlayReveal(photo),
                          )}
                        />
                        {/* A sibling of the open button, never its parent: a control
										    nested inside it would be a button within a button, which no
										    browser exposes to the keyboard. */}
                        <div
                          data-slot="photo-grid-overlay"
                          className={cn(
                            "pointer-events-none absolute inset-0 z-10",
                            "transition-opacity duration-fast",
                            overlayReveal(photo),
                          )}
                        >
                          {renderOverlay(photo, index)}
                        </div>
                      </>
                    )}
                  </figure>
                );
              },
            }}
          />
        </SSR>
      </section>
    </BusyWrap>
  );
}

/* Rows of varied-width blocks at one height, standing in for the proportions the real
   photos will have. Three rows is enough to read as a gallery. */
const SKELETON_ROWS = [
  [3, 2, 1.5],
  [2, 2.5, 1.5],
  [2.5, 1.5],
];

export interface PhotoGridSkeletonProps {
  rowHeight?: number;
  gap?: PhotoGridGap;
  radius?: PhotoGridRadius;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** The same justified rows while the set loads. Announce loading on the page, not here. */
export function PhotoGridSkeleton({
  rowHeight = 200,
  gap = "sm",
  radius = "md",
  className,
  ref,
}: PhotoGridSkeletonProps) {
  const spacing = GAP_PX[gap];
  return (
    <div
      ref={ref}
      data-slot="photo-grid-skeleton"
      aria-hidden="true"
      className={cn("flex flex-col", className)}
      style={{ gap: spacing }}
    >
      {SKELETON_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex" style={{ gap: spacing }}>
          {row.map((flex, cellIndex) => (
            <div key={cellIndex} style={{ flex }} className="min-w-0">
              <Skeleton
                className={cn("w-full", RADII[radius])}
                style={{ height: rowHeight }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
