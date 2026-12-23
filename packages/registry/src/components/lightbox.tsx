"use client";

import { lazy, Suspense, useState } from "react";
import type { ReactNode } from "react";

export interface LightboxPhoto {
  src: string;
  /** Required. Describe the picture; it names the slide for assistive tech. */
  alt: string;
  width?: number;
  height?: number;
  /** Shown under the picture; its presence loads the captions plugin. */
  caption?: ReactNode;
}

/**
 * The viewer's words, for a UI that isn't in English. `position` is a template:
 * `{index}` and `{total}` are replaced, as in "{index} of {total}".
 */
export interface LightboxLabels {
  previous?: string;
  next?: string;
  close?: string;
  lightbox?: string;
  gallery?: string;
  carousel?: string;
  slide?: string;
  position?: string;
  zoomIn?: string;
  zoomOut?: string;
  thumbnails?: string;
  showThumbnails?: string;
  hideThumbnails?: string;
  caption?: string;
  showCaptions?: string;
  hideCaptions?: string;
}

export interface LightboxProps {
  photos: LightboxPhoto[];
  /**
   * Index of the photo being viewed, or undefined when closed. Driving it by index
   * rather than a boolean is what lets a grid open straight onto a chosen photo.
   */
  index?: number;
  onIndexChange?: (index: number) => void;
  onClose: () => void;
  /** A strip of thumbnails along the foot, for a set worth browsing. */
  thumbnails?: boolean;
  /** Pinch, scroll and double-click to zoom. */
  zoom?: boolean;
  /** "3 of 12" in the corner. */
  counter?: boolean;
  labels?: LightboxLabels;
}

const LightboxViewer = lazy(() =>
  import("@/ui/components/lightbox-shared").then((module) => ({
    default: module.LightboxViewer,
  })),
);

/**
 * One photo at a time, full screen, with the set to arrow through. Wraps `yet-another-react-lightbox`, which supplies zoom, pinch, swipe, preloading
 * and the focus trap.
 *
 * Adds the library's tokens, so the chrome matches the app, and an index-driven API:
 * pass the index to open on and `undefined` to close, which is what `photo-grid`'s
 * `onPhotoClick` hands over. Arrow keys move, in reading order (Left is next in
 * right-to-left), Escape closes, and focus returns to whatever opened it.
 */
export function Lightbox(props: LightboxProps) {
  /* Mounted on first open and kept after, so the library's close animation still
	   runs; state set during render on the prop change, not in an effect. */
  const [hasOpened, setHasOpened] = useState(props.index !== undefined);
  if (props.index !== undefined && !hasOpened) setHasOpened(true);
  if (!hasOpened) return null;

  return (
    <Suspense fallback={null}>
      <LightboxViewer {...props} />
    </Suspense>
  );
}
