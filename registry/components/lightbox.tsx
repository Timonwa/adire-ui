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
}

/**
 * One photo at a time, full screen, with the set to arrow through. Wraps `yet-another-react-lightbox`, which supplies zoom, pinch, swipe, preloading
 * and the focus trap.
 *
 * Adds the library's tokens, so the chrome matches the app, and an index-driven API:
 * pass the index to open on and `undefined` to close, which is what `photo-grid`'s
 * `onPhotoClick` hands over. Arrow keys move, Escape closes, and focus returns to whatever
 * opened it.
 */
export function Lightbox({
	photos,
	index,
	onIndexChange,
	onClose,
	thumbnails = false,
	zoom = true,
	counter = true,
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
			open={index !== undefined}
			index={index ?? 0}
			close={onClose}
			on={{ view: ({ index: next }) => onIndexChange?.(next) }}
			plugins={plugins}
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
