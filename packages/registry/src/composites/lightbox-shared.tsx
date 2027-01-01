"use client";

import { useId } from "react";
import type { Ref } from "react";
import YARL from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import type { Slide } from "yet-another-react-lightbox";
import type { LightboxLabels, LightboxProps } from "@/ui/composites/lightbox";

/* The library's own keys. A key left out keeps its English default, so an unset one is
   dropped rather than passed as undefined. */
function getLibraryLabels(labels: LightboxLabels) {
  const entries = Object.entries({
    Previous: labels.previous,
    Next: labels.next,
    Close: labels.close,
    Lightbox: labels.lightbox,
    "Photo gallery": labels.gallery,
    Carousel: labels.carousel,
    Slide: labels.slide,
    "{index} of {total}": labels.position,
    "Zoom in": labels.zoomIn,
    "Zoom out": labels.zoomOut,
    Thumbnails: labels.thumbnails,
    "Show thumbnails": labels.showThumbnails,
    "Hide thumbnails": labels.hideThumbnails,
    Caption: labels.caption,
    "Show captions": labels.showCaptions,
    "Hide captions": labels.hideCaptions,
    // The library's own defaults for these are title case; ours are sentence case.
    "Enter Fullscreen": labels.enterFullscreen ?? "Enter full screen",
    "Exit Fullscreen": labels.exitFullscreen ?? "Exit full screen",
    Download: labels.download,
  });
  return Object.fromEntries(entries.filter((entry) => entry[1] !== undefined));
}

/* The library's own download fetches cross-origin files with XHR, a network call no
   component makes; a plain download link leaves saving to the browser, and a
   cross-origin file the browser won't save opens in a new tab instead. */
function saveSlide(slide: Slide) {
  if (typeof slide.download !== "string") return;
  const link = document.createElement("a");
  link.href = slide.download;
  link.download = "";
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
}

function assignRef(
  ref: Ref<HTMLDivElement> | undefined,
  element: HTMLDivElement | null,
) {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}

/**
 * Lightbox's viewer, in a file of its own so the library and its styles load only
 * when a photo is first opened, not with every page that has a gallery.
 */
export function LightboxViewer({
  photos,
  open,
  index,
  onIndexChange,
  onOpenChange,
  thumbnails = false,
  zoom = true,
  counter = true,
  fullscreen = false,
  download = false,
  labels = {},
  className,
  ref,
}: LightboxProps) {
  /* The library takes no ref, so the root is found by a class unique to this viewer. */
  const rootClass = `adire-lightbox-${useId().replace(/[^\w-]/g, "")}`;

  /* Captions load from the data rather than a flag: the library renders a slide's
	   description only when this plugin is present, so a caption with no plugin is a
	   prop that silently does nothing. */
  const captioned = photos.some((photo) => photo.caption !== undefined);

  const plugins = [
    ...(zoom ? [Zoom] : []),
    ...(counter ? [Counter] : []),
    ...(thumbnails ? [Thumbnails] : []),
    ...(captioned ? [Captions] : []),
    ...(fullscreen ? [Fullscreen] : []),
    ...(download ? [Download] : []),
  ];

  return (
    <YARL
      open={open}
      index={index ?? 0}
      close={() => onOpenChange(false)}
      className={className ? `${rootClass} ${className}` : rootClass}
      on={{
        view: ({ index: next }) => onIndexChange?.(next),
        entering: () =>
          assignRef(
            ref,
            document.querySelector<HTMLDivElement>(`.${rootClass}`),
          ),
        exited: () => assignRef(ref, null),
      }}
      download={{ download: ({ slide }) => saveSlide(slide) }}
      plugins={plugins}
      labels={getLibraryLabels(labels)}
      slides={photos.map((photo) => ({
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        description: photo.caption,
        download: photo.downloadSrc ?? photo.src,
      }))}
      /* The library's own custom properties, pointed at ours — so a theme change
			   moves the lightbox with everything else instead of leaving it behind. */
      styles={{
        container: { backgroundColor: "var(--color-overlay)" },
        button: { color: "var(--color-on-media)", filter: "none" },
        icon: { color: "var(--color-on-media)" },
        slide: { color: "var(--color-on-media)" },
      }}
      /* The counter is text over a see-through overlay, so whatever page sits behind
			   decides its contrast; a scrim of its own keeps it readable on any page. */
      counter={{
        container: {
          style: {
            color: "var(--color-on-media)",
            backgroundColor: "var(--color-media-scrim)",
            borderRadius: "var(--radius-md)",
            filter: "none",
          },
        },
      }}
      animation={{ fade: 200, swipe: 250 }}
      controller={{ closeOnBackdropClick: true }}
    />
  );
}
