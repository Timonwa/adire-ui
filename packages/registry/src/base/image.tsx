"use client";

import { createContext, createElement, useContext, useState } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { RADII, type Radius } from "@/lib/utils/scales";

/** A named frame shape: `auto` follows the image, `square` is 1:1, `video` 16:9, `portrait` 3:4 and `wide` 21:9. */
export type ImageAspectPreset =
  "auto" | "square" | "video" | "portrait" | "wide";
/** A value of `aspect`: a preset, or any ratio written as `"<width>/<height>"`, such as `"4/3"`. */
export type ImageAspect = ImageAspectPreset | `${number}/${number}`;
/** A value of `fit`: how the picture fills its frame, as CSS `object-fit` does. */
export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
/** A value of `radius`: the frame's corners, from `none` to `full`. */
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
 * className, onLoad and onError. A component that needs more, such as fixed
 * dimensions or a fill mode, gets a small wrapper in your app that supplies them.
 * At your app's root, not in this file: `adire-ui add --overwrite` restores this file.
 */
const ImageComponentContext = createContext<ElementType>("img");

/** Props for `ImageProvider`. */
export interface ImageProviderProps {
  /** The image component Image and Avatar render inside this provider, such as your framework's. It receives an `<img>`'s props. */
  component: ElementType;
  /** The part of your app, usually all of it, whose images render through `component`. */
  children: ReactNode;
}

/** Sets the image component every Image and Avatar inside it renders, so they go through your framework's image optimization. */
export function ImageProvider({ component, children }: ImageProviderProps) {
  return (
    <ImageComponentContext value={component}>{children}</ImageComponentContext>
  );
}

/** Returns the image component the nearest `ImageProvider` set, or `"img"` outside one, for your own components that should follow it. */
export function useImageComponent(): ElementType {
  return useContext(ImageComponentContext);
}

/** Props for `Image`: an `<img>`'s own props, which reach the picture, plus the frame's. */
export interface ImageProps extends Omit<ComponentProps<"img">, "alt"> {
  /** The image's address. An empty string shows the fallback. */
  src: string;
  /** What the image shows, read by screen readers and kept when the file fails. Pass `""` only for a decorative image. */
  alt: string;
  /** The frame's shape: a preset, or a ratio such as `"4/3"`. `auto` lets the image set the height. */
  aspect?: ImageAspect;
  /** How the picture fills the frame, as CSS `object-fit` does. */
  fit?: ImageFit;
  /** The frame's corners, which clip the picture. */
  radius?: ImageRadius;
  /** What the frame shows when `src` is empty or the file fails to load. Without it, the frame shows a picture icon. */
  fallback?: ReactNode;
  /** Classes for the box the fallback sits in, such as its fill and text color. */
  fallbackClassName?: string;
  /** Shows a shimmer on the frame until the image loads. */
  shimmer?: boolean;
  /** Classes for the frame, which sets the image's size, such as `w-64`. `className` goes on the picture itself. */
  wrapperClassName?: string;
  /** An image component for this one Image, in place of the one `ImageProvider` set. */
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
 * Shows an image in a sized frame with a fixed shape, a shimmer while it loads and a
 * fallback in place of the browser's broken-image icon. Size it with `wrapperClassName`, such as `w-64`.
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
      /* The frame that sets the size, shape and corners, and clips the picture. */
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
          /* The box shown in place of the picture when there's no file or it fails. */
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
          /* The picture itself, rendered through your image component. */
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
