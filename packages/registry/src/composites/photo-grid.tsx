"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import {
  ColumnsPhotoAlbum,
  MasonryPhotoAlbum,
  RowsPhotoAlbum,
} from "react-photo-album";
import SSR from "react-photo-album/ssr";
import "react-photo-album/rows.css";
import "react-photo-album/columns.css";
import "react-photo-album/masonry.css";
import { Skeleton } from "@/ui/base/skeleton";
import { BusyWrap, type BusyProps } from "@/ui/composites/busy-shared";
import { EmptyState } from "@/ui/composites/empty-state";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING_INSET,
  GAP_PX,
  RADIUS_CLASSES,
  type Gap,
  type Radius,
} from "@/lib/utils/scales";

/** A value of `gap`: the space between photos, from `none` to `3xl`. */
export type PhotoGridGap = Gap;

/* The rounding steps a tile accepts. `satisfies` checks each one is a real radius. */
/** The values `radius` takes, from `none` to `2xl`. */
export const PHOTO_GRID_RADII = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
] as const satisfies readonly Radius[];
/** A value of `radius`: the corners of each photo. */
export type PhotoGridRadius = (typeof PHOTO_GRID_RADII)[number];

/** One photo in the grid. */
export interface Photo {
  /** The image's address. */
  src: string;
  /** Describes the picture. Pass `""` only for a picture that carries no meaning. */
  alt: string;
  /** The image's natural width in pixels. The rows are worked out from each photo's proportions. */
  width: number;
  /** The image's natural height in pixels. The rows are worked out from each photo's proportions. */
  height: number;
  /**
   * Text over the bottom of the photo. On a photo that opens, it shows on hover and focus;
   * on any other photo, it always shows, since nothing there takes focus.
   */
  caption?: ReactNode;
  /** Larger copies of the image, each with its size, for the browser to choose from. */
  srcSet?: { src: string; width: number; height: number }[];
  /**
   * Dims the photo and stops it opening. `renderOverlay` still shows, so use it to say why,
   * such as with a spinner or a badge.
   */
  disabled?: boolean;
  /**
   * Keeps this photo's caption and overlay showing without a hover, for a photo that stays
   * marked, such as a selected one.
   */
  overlayVisible?: boolean;
}

/** The values `layout` takes: rows that fill the width, columns of equal width, or a masonry wall. */
export const PHOTO_GRID_LAYOUTS = ["rows", "columns", "masonry"] as const;
/** A value of `layout`: how the photos are laid out. */
export type PhotoGridLayout = (typeof PHOTO_GRID_LAYOUTS)[number];

/** The grid's words, for an app in another language. */
export interface PhotoGridLabels {
  /** Names a photo's button when the photo has no `alt` text. `position` counts from 1. */
  openPhoto: (position: number, total: number) => string;
  /** Announced while `loading`, since the skeleton itself is hidden from screen readers. */
  loading: string;
  /** The empty state's title, when `photos` is empty and you pass no `empty`. */
  emptyTitle: string;
  /** The empty state's description. */
  emptyDescription: string;
}

const DEFAULT_BREAKPOINTS = [360, 600, 900, 1200] as const;

const DEFAULT_LABELS: PhotoGridLabels = {
  openPhoto: (position, total) => `Open photo ${position} of ${total}`,
  loading: "Loading photos…",
  emptyTitle: "No photos yet",
  emptyDescription: "Photos appear here once there are some to show.",
};

/* The props every layout shares, typed from the rows album, whose photos, spacing and render the others take too. */
type AlbumProps = Pick<
  ComponentProps<typeof RowsPhotoAlbum<Photo>>,
  "photos" | "spacing" | "render"
>;

/* Columns by the grid's own width, when `columns` isn't set. */
const columnsFor = (width: number) => (width < 600 ? 2 : width < 900 ? 3 : 4);

/* Lucide `images`, for the default empty state. */
const EMPTY_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 22H4a2 2 0 0 1-2-2V6" />
    <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
    <circle cx="12" cy="8" r="2" />
    <rect width="16" height="16" x="6" y="2" rx="2" />
  </svg>
);

/** PhotoGrid's props, plus the `busy` props and a `<section>`'s attributes. */
export interface PhotoGridProps
  extends Omit<ComponentProps<"section">, "children">, BusyProps {
  /** The photos, in order. */
  photos: Photo[];
  /** The gallery's accessible name. Say what the pictures are, such as "Indigo cloth for sale". */
  label: string;
  /**
   * The height in pixels each row aims for. Each row's real height differs a little, so
   * the row fills the width without cropping a photo.
   */
  rowHeight?: number;
  /** The space between photos. */
  gap?: PhotoGridGap;
  /**
   * How the photos are laid out: `rows` that fill the width at `rowHeight`, `columns` of
   * equal width filled in order, or `masonry`, columns filled shortest first.
   * @default "rows"
   */
  layout?: PhotoGridLayout;
  /**
   * How many columns `columns` and `masonry` use.
   * @default 2, 3 or 4, by the grid's width
   */
  columns?: number;
  /** The corners of each photo. */
  radius?: PhotoGridRadius;
  /** Makes each photo a button, and is called with its index when one is pressed. Open a Lightbox from it, for example. */
  onPhotoClick?: (index: number) => void;
  /**
   * Renders your own controls over each photo, over a dark gradient, on hover and focus.
   * The layer ignores the pointer, so give each control `pointer-events-auto` and a target
   * of at least 24 by 24 pixels.
   */
  renderOverlay?: (photo: Photo, index: number) => ReactNode;
  /** Shows a skeleton in the same rows in place of the photos, for a first load. */
  loading?: boolean;
  /**
   * Replaces the empty state shown when `photos` is empty.
   * @default An EmptyState with `labels.emptyTitle` and `labels.emptyDescription`
   */
  empty?: ReactNode;
  /**
   * The container widths, in pixels, to lay the rows out at for the server render. Until
   * the browser measures the real width, a media query shows the matching layout, so the
   * photos don't move when the page hydrates. Defaults to 360, 600, 900 and 1200.
   */
  breakpoints?: readonly number[];
  /**
   * The grid's words, to replace any of its English defaults.
   * @default English labels
   */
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
 * Shows photos in rows that fill the width, each photo at its own proportions, so none
 * is cropped. The rows come from `react-photo-album`. It reports which photo was pressed;
 * pair it with Lightbox to view one over the whole screen.
 *
 * Its parent needs a width of its own. The rows are laid out from the measured width, so
 * inside a parent sized by its content, such as an `inline-block`, it renders nothing.
 */
export function PhotoGrid({
  photos,
  label,
  rowHeight = 200,
  gap = "sm",
  layout = "rows",
  columns,
  radius = "md",
  onPhotoClick,
  renderOverlay,
  loading = false,
  busy = false,
  busyLabel,
  spinner,
  spinnerSize,
  contentClassName,
  empty,
  breakpoints = DEFAULT_BREAKPOINTS,
  labels,
  className,
  ...props
}: PhotoGridProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  /* The same named region in every state, so `className`, `label` and your attributes hold. */
  if (loading) {
    return (
      <section
        /* The gallery region, holding the skeleton while `loading`. */
        data-slot="photo-grid"
        aria-label={label}
        aria-busy="true"
        className={className}
        {...props}
      >
        <PhotoGridSkeleton rowHeight={rowHeight} gap={gap} radius={radius} />
        <p role="status" className="sr-only">
          {text.loading}
        </p>
      </section>
    );
  }

  if (photos.length === 0) {
    return (
      <section
        /* The gallery region, holding the empty state when there are no photos. */
        data-slot="photo-grid"
        aria-label={label}
        className={className}
        {...props}
      >
        {empty ?? (
          <EmptyState
            icon={EMPTY_ICON}
            title={text.emptyTitle}
            description={text.emptyDescription}
            live="polite"
          />
        )}
      </section>
    );
  }

  /* What every layout takes: the photos, the space between them and how each one draws. */
  const album: AlbumProps = {
    photos: photos.map((photo) => ({
      ...photo,
      /* The library names this field `alt`, and treats "" as decorative
         exactly as HTML does. */
      alt: photo.alt,
    })),
    spacing: GAP_PX[gap],
    render: {
      /* A picture with a caption and controls over it is a figure — and it has
						   to be a flow element either way, since a span may hold no div. */
      image: ({ alt, ...rest }, { photo, index }) => {
        const image = (
          <img
            {...rest}
            /* The photo. */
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
            /* One photo's box, holding the image, its caption and its overlay. */
            data-slot="photo-grid-item"
            className={cn(
              "group relative m-0 size-full overflow-hidden",
              RADIUS_CLASSES[radius],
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
                /* The button around the photo, with `onPhotoClick`. */
                data-slot="photo-grid-trigger"
                onClick={() => onPhotoClick?.(index)}
                aria-label={
                  alt ? undefined : text.openPhoto(index + 1, photos.length)
                }
                className={cn(
                  "block size-full cursor-pointer",
                  FOCUS_RING_INSET,
                  RADIUS_CLASSES[radius],
                )}
              >
                {image}
              </button>
            ) : (
              image
            )}
            {photo.caption && (
              <figcaption
                /* The caption over the bottom of the photo. */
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
                  /* The gradient behind the overlay, with `renderOverlay`. */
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
                  /* The layer holding what `renderOverlay` returns. */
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
    },
  };

  /* `busy` keeps the photos and dims them, where `loading` replaces them with
	   bones: a refetch that swaps a measured grid for a skeleton and back is
	   what makes an album jump on every filter. */
  return (
    <BusyWrap
      /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
      data-slot="photo-grid-busy"
      busy={busy}
      busyLabel={busyLabel}
      spinner={spinner}
      spinnerSize={spinnerSize}
      contentClassName={contentClassName}
    >
      <section
        /* The gallery region, a `<section>` named by `label`. */
        data-slot="photo-grid"
        aria-label={label}
        className={className}
        {...props}
      >
        <SSR breakpoints={breakpoints}>
          {layout === "rows" ? (
            <RowsPhotoAlbum
              {...album}
              targetRowHeight={rowHeight}
              /* One row is never made of a single stretched photo just to fill the
                 width; a short last row is better than a distorted one. */
              rowConstraints={{ singleRowMaxHeight: rowHeight * 1.5 }}
            />
          ) : layout === "columns" ? (
            <ColumnsPhotoAlbum {...album} columns={columns ?? columnsFor} />
          ) : (
            <MasonryPhotoAlbum {...album} columns={columns ?? columnsFor} />
          )}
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

/** PhotoGridSkeleton's props. Match them to the PhotoGrid it stands in for. */
export interface PhotoGridSkeletonProps {
  /** The height of each row of placeholders, in pixels. */
  rowHeight?: number;
  /** The space between placeholders. */
  gap?: PhotoGridGap;
  /** The corners of each placeholder. */
  radius?: PhotoGridRadius;
  /** Classes for the skeleton's outer box. */
  className?: string;
  /** A ref to the skeleton's outer `<div>`. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Placeholder rows in PhotoGrid's layout while the photos load, which PhotoGrid shows
 * with `loading`. Screen readers skip it, so announce the loading elsewhere on the page.
 */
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
      /* The skeleton's outer box. */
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
                className={cn("w-full", RADIUS_CLASSES[radius])}
                style={{ height: rowHeight }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
