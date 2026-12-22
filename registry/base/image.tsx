"use client";

import { createContext, createElement, useContext, useState } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { RADII, type Radius } from "@/lib/utils/scales";

export type ImageAspectPreset =
  "auto" | "square" | "video" | "portrait" | "wide";
/** A preset, or any custom ratio as "width/height" — e.g. "4/3", "2/1". */
export type ImageAspect = ImageAspectPreset | `${number}/${number}`;
export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
export type ImageRadius = Radius;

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

/**
 * The seam Image and Avatar render their picture through. Set your framework's image
 * component once, near the root of your app, and both follow:
 *
 *     <ImageProvider component={FrameworkImage}>{children}</ImageProvider>
 *
 * It receives the props an <img> would: src, alt, width, height, loading,
 * className, onLoad and onError. A component that needs more — fixed dimensions,
 * or a fill mode — gets a small wrapper in your app that supplies them.
 * At your app's root, not in this file: `adire add --overwrite` restores this file.
 */
const ImageComponentContext = createContext<ElementType>("img");

export interface ImageProviderProps {
  /** Your framework's image component. It is given an <img>'s props. */
  component: ElementType;
  children: ReactNode;
}

export function ImageProvider({ component, children }: ImageProviderProps) {
  return (
    <ImageComponentContext value={component}>{children}</ImageComponentContext>
  );
}

/** The image component set by the nearest ImageProvider, or "img". */
export function useImageComponent(): ElementType {
  return useContext(ImageComponentContext);
}

export interface ImageProps extends Omit<ComponentProps<"img">, "alt"> {
  src: string;
  /** Required — use "" only for purely decorative images. */
  alt: string;
  aspect?: ImageAspect;
  fit?: ImageFit;
  radius?: ImageRadius;
  /** Shown when the URL is missing or fails; defaults to a token-toned frame. */
  fallback?: ReactNode;
  /** Classes for the frame the fallback sits in — its fill and color. */
  fallbackClassName?: string;
  /** Skeleton shimmer while the image loads. */
  shimmer?: boolean;
  /** Class for the sized wrapper (dimensions belong here). */
  wrapperClassName?: string;
  /** Overrides the provider's image component for one instance. */
  as?: ElementType;
}

/* Just the glyph: the frame around it is the fallback wrapper's, so it isn't drawn twice. */
function FallbackFrame() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className="size-[30%] min-h-6 min-w-6 text-subtle"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.5-3.5a2 2 0 0 0-2.8 0L6 20" />
    </svg>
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
  fallbackClassName,
  shimmer = true,
  wrapperClassName,
  className,
  loading = "lazy",
  as,
  ...props
}: ImageProps) {
  const imageComponent = useImageComponent();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showFallback = !src || failed;
  const presetAspect = Object.hasOwn(ASPECTS, aspect)
    ? ASPECTS[aspect as ImageAspectPreset]
    : undefined;
  /* Custom "w/h" ratios apply as an inline style; presets stay utilities. */
  const customAspect =
    presetAspect === undefined ? { aspectRatio: aspect } : undefined;

  return (
    <span
      data-slot="image-frame"
      style={customAspect}
      className={cn(
        "relative block overflow-hidden",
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
          data-slot="image-fallback"
          className={cn(
            "flex size-full items-center justify-center bg-bg-subtle text-muted",
            fallbackClassName,
          )}
          {...(alt
            ? { role: "img", "aria-label": alt }
            : { "aria-hidden": true })}
        >
          {fallback ?? <FallbackFrame />}
        </span>
      ) : (
        /* createElement, not JSX: as in Link, the component comes from context. */
        createElement(as ?? imageComponent, {
          "data-slot": "image",
          src,
          alt,
          loading,
          decoding: "async",
          onError: () => setFailed(true),
          onLoad: () => setLoaded(true),
          className: cn("size-full", FITS[fit], className),
          ...props,
        })
      )}
    </span>
  );
}
