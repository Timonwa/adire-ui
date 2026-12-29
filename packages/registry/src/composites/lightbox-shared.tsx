"use client";

import YARL from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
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
  });
  return Object.fromEntries(entries.filter((entry) => entry[1] !== undefined));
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
  labels = {},
}: LightboxProps) {
  /* Captions load from the data rather than a flag: the library renders a slide's
	   description only when this plugin is present, so a caption with no plugin is a
	   prop that silently does nothing. */
  const captioned = photos.some((photo) => photo.caption !== undefined);

  const plugins = [
    ...(zoom ? [Zoom] : []),
    ...(counter ? [Counter] : []),
    ...(thumbnails ? [Thumbnails] : []),
    ...(captioned ? [Captions] : []),
  ];

  return (
    <YARL
      open={open}
      index={index ?? 0}
      close={() => onOpenChange(false)}
      on={{ view: ({ index: next }) => onIndexChange?.(next) }}
      plugins={plugins}
      labels={getLibraryLabels(labels)}
      slides={photos.map((photo) => ({
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        description: photo.caption,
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
