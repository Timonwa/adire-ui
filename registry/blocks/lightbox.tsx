"use client";

import YARL from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import type { ReactNode } from "react";

export interface LightboxPhoto {
	src: string;
	/** Required. Describe the picture; it names the slide for assistive tech. */
	alt: string;
	width?: number;
	height?: number;
	/** Shown under the picture. */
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
 * One photo at a time, full screen, with the set to arrow through. Built on
 * `yet-another-react-lightbox` rather than hand-rolled: zoom, pinch, swipe, preloading
 * and the focus trap are a long tail of behaviour that a gallery viewer lives or dies
 * by, and none of it is design.
 *
 * What this adds is the part a library cannot know: our tokens, so the chrome matches
 * the rest of the app rather than arriving as a black box, and an index-driven API that
 * `photo-grid` can hand straight over. Arrow keys move, Escape closes, focus returns to
 * the tile that opened it — the library's doing, kept here on purpose.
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
	const plugins = [
		...(zoom ? [Zoom] : []),
		...(counter ? [Counter] : []),
		...(thumbnails ? [Thumbnails] : []),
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
			animation={{ fade: 200, swipe: 250 }}
			controller={{ closeOnBackdropClick: true }}
		/>
	);
}
