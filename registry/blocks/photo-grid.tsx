"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { RowsPhotoAlbum } from "react-photo-album";
import "react-photo-album/rows.css";
import { cn } from "@/lib/utils/cn";

export type PhotoGridGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type PhotoGridRadius = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

/* In pixels, because the layout is measured rather than laid out by CSS: the
   library needs a number to partition rows with. */
const GAPS: Record<PhotoGridGap, number> = {
	none: 0,
	xs: 2,
	sm: 4,
	md: 8,
	lg: 12,
	xl: 16,
};

const RADII: Record<PhotoGridRadius, string> = {
	none: "rounded-none",
	xs: "rounded-xs",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	"2xl": "rounded-2xl",
};

export interface Photo {
	src: string;
	/** Required. Describe the picture; "" only for one that carries no meaning. */
	alt: string;
	/** Natural size. Required: the row partition is computed from the proportions. */
	width: number;
	height: number;
	/** Shown over the foot of the tile on hover and focus. */
	caption?: ReactNode;
	/** Wider sources for the browser to choose from. */
	srcSet?: { src: string; width: number; height: number }[];
}

export interface PhotoGridProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"children"
> {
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
	onOpen?: (index: number) => void;
}

/**
 * A gallery in justified rows, the shape Google Photos uses: photos keep their own
 * proportions, and each row's height is computed so the row fills the width exactly.
 * Nothing is cropped — the height gives, not the picture.
 *
 * The partition comes from `react-photo-album`, which solves it properly (and is
 * what tali already uses). Doing it in CSS alone means fixing every row to one
 * height and cropping the difference, which is a tiled grid wearing a gallery's
 * clothes. This component adds what that library leaves to you: the region's name,
 * the tile's radius and captions, keyboard-openable tiles, and our tokens.
 *
 * It shows pictures and reports which one was opened. Viewing one full-screen is
 * Lightbox's job; a gallery that opens into one is the two of them together.
 */
export function PhotoGrid({
	photos,
	label,
	rowHeight = 200,
	gap = "sm",
	radius = "md",
	onOpen,
	className,
	...props
}: PhotoGridProps) {
	return (
		<section aria-label={label} className={className} {...props}>
			<RowsPhotoAlbum
				photos={photos.map((photo) => ({
					...photo,
					/* The library names this field `alt`, and treats "" as decorative
					   exactly as HTML does. */
					alt: photo.alt,
				}))}
				targetRowHeight={rowHeight}
				spacing={GAPS[gap]}
				/* One row is never made of a single stretched photo just to fill the
				   width; a short last row is better than a distorted one. */
				rowConstraints={{ singleRowMaxHeight: rowHeight * 1.5 }}
				render={{
					image: ({ alt, ...rest }, { photo, index }) => (
						<span
							className={cn(
								"group relative block size-full overflow-hidden",
								RADII[radius],
							)}
						>
							<img
								{...rest}
								alt={alt}
								loading="lazy"
								decoding="async"
								className="size-full object-cover"
							/>
							{photo.caption && (
								<span
									className={cn(
										"pointer-events-none absolute inset-x-0 bottom-0 bg-media-scrim p-2 text-on-media text-xs",
										"opacity-0 transition-opacity duration-fast",
										"group-hover:opacity-100 group-focus-within:opacity-100",
									)}
								>
									{photo.caption}
								</span>
							)}
							{onOpen && (
								/* A real button over the tile, so the gallery is walkable by Tab
								   and openable by Enter. The image carries the name. */
								<button
									type="button"
									onClick={() => onOpen(index)}
									aria-label={alt || undefined}
									className={cn(
										"absolute inset-0 cursor-zoom-in",
										"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
										RADII[radius],
									)}
								/>
							)}
						</span>
					),
				}}
			/>
		</section>
	);
}
