"use client";

import { useState } from "react";
import type { ImgHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ImageAspectPreset =
	"auto" | "square" | "video" | "portrait" | "wide";
/** A preset, or any custom ratio as "width/height" — e.g. "4/3", "2/1". */
export type ImageAspect = ImageAspectPreset | `${number}/${number}`;
export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
export type ImageRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

const ASPECTS: Record<ImageAspectPreset, string> = {
	auto: "",
	square: "aspect-square",
	video: "aspect-video",
	portrait: "aspect-[3/4]",
	wide: "aspect-[21/9]",
};

const FITS: Record<ImageFit, string> = {
	cover: "object-cover",
	contain: "object-contain",
	fill: "object-fill",
	none: "object-none",
	"scale-down": "object-scale-down",
};

const RADII: Record<ImageRadius, string> = {
	none: "rounded-none",
	xs: "rounded-xs",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	"2xl": "rounded-2xl",
	"3xl": "rounded-3xl",
	full: "rounded-full",
	pill: "rounded-pill",
};

export interface ImageProps extends Omit<
	ImgHTMLAttributes<HTMLImageElement>,
	"alt"
> {
	src: string;
	/** Required — use "" only for purely decorative images. */
	alt: string;
	aspect?: ImageAspect;
	fit?: ImageFit;
	radius?: ImageRadius;
	/** Shown when the URL is missing or fails; defaults to a token-toned frame. */
	fallback?: ReactNode;
	/** Skeleton shimmer while the image loads. */
	shimmer?: boolean;
	/** Class for the sized wrapper (dimensions belong here). */
	wrapperClassName?: string;
}

function FallbackFrame() {
	return (
		<span className="flex size-full items-center justify-center bg-bg-subtle text-subtle">
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				aria-hidden="true"
				className="size-[30%] min-h-6 min-w-6"
			>
				<rect x="3" y="3" width="18" height="18" rx="2" />
				<circle cx="9" cy="9" r="2" />
				<path d="m21 15-3.5-3.5a2 2 0 0 0-2.8 0L6 20" />
			</svg>
		</span>
	);
}

/**
 * Framework-agnostic image with aspect presets, a failure fallback (never a
 * broken-image glyph), and a loading shimmer. Dimensions come from the
 * wrapper: size it with wrapperClassName (e.g. "w-64").
 */
export function Image({
	src,
	alt,
	aspect = "auto",
	fit = "cover",
	radius = "lg",
	fallback,
	shimmer = true,
	wrapperClassName,
	className,
	loading = "lazy",
	...props
}: ImageProps) {
	const [failed, setFailed] = useState(false);
	const [loaded, setLoaded] = useState(false);
	const showFallback = !src || failed;
	const presetAspect = ASPECTS[aspect as ImageAspectPreset];
	/* Custom "w/h" ratios apply as an inline style; presets stay utilities. */
	const customAspect =
		presetAspect === undefined ? { aspectRatio: aspect } : undefined;

	return (
		<span
			style={customAspect}
			className={cn(
				"block overflow-hidden",
				presetAspect,
				RADII[radius],
				shimmer && !loaded && !showFallback && "skeleton",
				wrapperClassName,
			)}
		>
			{showFallback ? (
				/* Keep the alt when the image fails — otherwise a meaningful image
				   degrades to silence for assistive tech. */
				<span
					className="block size-full"
					{...(alt
						? { role: "img", "aria-label": alt }
						: { "aria-hidden": true })}
				>
					{fallback ?? <FallbackFrame />}
				</span>
			) : (
				<img
					src={src}
					alt={alt}
					loading={loading}
					decoding="async"
					onError={() => setFailed(true)}
					onLoad={() => setLoaded(true)}
					className={cn("size-full", FITS[fit], className)}
					{...props}
				/>
			)}
		</span>
	);
}
