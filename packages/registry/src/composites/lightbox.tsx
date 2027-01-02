"use client";

import { lazy, Suspense, useState } from "react";
import type { ReactNode, Ref } from "react";

/** One photo in the viewer. A `PhotoGrid` `Photo` fits this shape too. */
export interface LightboxPhoto {
  /** The image's address. */
  src: string;
  /** Describes the picture for screen readers, as the image's `alt`. */
  alt: string;
  /** The image's natural width in pixels. */
  width?: number;
  /** The image's natural height in pixels. */
  height?: number;
  /** Text shown under the picture. A caption on any photo turns captions on for the set. */
  caption?: ReactNode;
  /**
   * The address the download button saves, such as the full-size original.
   * @default src
   */
  downloadSrc?: string;
}

/**
 * The viewer's words, for an app in another language. Each one you leave out keeps its
 * English default, shown in each field's `@default` tag.
 */
export interface LightboxLabels {
  /**
   * The previous-photo button's name.
   * @default "Previous"
   */
  previous?: string;
  /**
   * The next-photo button's name.
   * @default "Next"
   */
  next?: string;
  /**
   * The close button's name.
   * @default "Close"
   */
  close?: string;
  /**
   * The viewer's accessible name.
   * @default "Lightbox"
   */
  lightbox?: string;
  /**
   * The accessible name of the strip of photos.
   * @default "Photo gallery"
   */
  gallery?: string;
  /**
   * The role screen readers announce for the strip of photos.
   * @default "Carousel"
   */
  carousel?: string;
  /**
   * The role screen readers announce for each photo.
   * @default "Slide"
   */
  slide?: string;
  /**
   * Each photo's accessible name, where `{index}` and `{total}` become its position and the number of photos.
   * @default "{index} of {total}"
   */
  position?: string;
  /**
   * The zoom-in button's name.
   * @default "Zoom in"
   */
  zoomIn?: string;
  /**
   * The zoom-out button's name.
   * @default "Zoom out"
   */
  zoomOut?: string;
  /**
   * The accessible name of the thumbnail strip.
   * @default "Thumbnails"
   */
  thumbnails?: string;
  /**
   * The name of a button that shows the thumbnails, which this viewer doesn't have.
   * @default "Show thumbnails"
   */
  showThumbnails?: string;
  /**
   * The name of a button that hides the thumbnails, which this viewer doesn't have.
   * @default "Hide thumbnails"
   */
  hideThumbnails?: string;
  /**
   * The role screen readers announce for a caption.
   * @default "Caption"
   */
  caption?: string;
  /**
   * The name of a button that shows the captions, which this viewer doesn't have.
   * @default "Show captions"
   */
  showCaptions?: string;
  /**
   * The name of a button that hides the captions, which this viewer doesn't have.
   * @default "Hide captions"
   */
  hideCaptions?: string;
  /**
   * The name of the button that fills the screen with the viewer.
   * @default "Enter full screen"
   */
  enterFullscreen?: string;
  /**
   * The name of the button that leaves full screen.
   * @default "Exit full screen"
   */
  exitFullscreen?: string;
  /**
   * The download button's name.
   * @default "Download"
   */
  download?: string;
}

/** Lightbox's props. */
export interface LightboxProps {
  /** The photos to step through, in order. */
  photos: LightboxPhoto[];
  /** Whether the viewer is open. Set it from your own state, such as when a photo in a grid is clicked. */
  open: boolean;
  /** Called with `false` when the reader closes the viewer. Pass your state's setter. */
  onOpenChange: (open: boolean) => void;
  /**
   * The index of the photo on screen, counted from 0, such as the one clicked in a grid.
   * @default 0
   */
  index?: number;
  /** Called with the new index when the reader moves to another photo. */
  onIndexChange?: (index: number) => void;
  /**
   * Shows a strip of thumbnails along the bottom, for a set worth browsing.
   * @default false
   */
  thumbnails?: boolean;
  /**
   * Lets the reader zoom in with two toolbar buttons, a pinch, a double-click, or Ctrl and the scroll wheel.
   * @default true
   */
  zoom?: boolean;
  /**
   * Shows the photo's position in the set, such as "3 / 12", in the corner.
   * @default true
   */
  counter?: boolean;
  /**
   * Shows a button that fills the whole screen with the viewer, where the browser allows it.
   * @default false
   */
  fullscreen?: boolean;
  /**
   * Shows a button that saves the photo on screen, from its `downloadSrc` or `src`.
   * @default false
   */
  download?: boolean;
  /**
   * The viewer's words, to replace any of its English defaults.
   * @default English labels
   */
  labels?: LightboxLabels;
  /** Classes for the viewer's root element, which covers the screen while it's open. */
  className?: string;
  /** Reaches the viewer's root element while it's open, and `null` once it closes. */
  ref?: Ref<HTMLDivElement>;
}

const LightboxViewer = lazy(() =>
  import("@/ui/composites/lightbox-shared").then((module) => ({
    default: module.LightboxViewer,
  })),
);

/**
 * Shows one photo at a time over the whole screen, with buttons and Arrow keys to move
 * through the set. It wraps `yet-another-react-lightbox`, which supplies the zoom, the
 * swipes, and the keys, and takes its colors from your theme.
 *
 * Set `open` and the `index` of the photo to show, such as the one PhotoGrid's
 * `onPhotoClick` reports. The viewer's code loads the first time it opens.
 */
export function Lightbox(props: LightboxProps) {
  /* Mounted on first open and kept after, so the library's close animation still
	   runs; state set during render on the prop change, not in an effect. */
  const [hasOpened, setHasOpened] = useState(props.open);
  if (props.open && !hasOpened) setHasOpened(true);
  if (!hasOpened) return null;

  return (
    <Suspense fallback={null}>
      <LightboxViewer {...props} />
    </Suspense>
  );
}
