"use client";

import { createElement } from "react";
import type {
  ComponentProps,
  CSSProperties,
  ElementType,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import {
  BRAND_TONES,
  FOCUS_RING,
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  type PassiveVariant,
  type Radius,
  type Size,
} from "@/lib/utils/scales";
import {
  useImageComponent,
  useImageLoadingStatus,
  type ImageLoadingStatus,
} from "@/ui/base/image";
import { Link } from "@/ui/base/link";

/** A value of `size`: the diameter and the initials' text size together, from `xs` to `3xl`. */
export type AvatarSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type AvatarRadius = Radius;
/** A value of `variant`: how the tone is painted behind the initials, as a fill, a tint, or an outline. */
export type AvatarVariant = PassiveVariant;
/** The values of `tone`: `auto`, which makes a color from the name, then `primary`, `secondary`, and `neutral`. */
export const AVATAR_TONES = ["auto", ...BRAND_TONES] as const;
/** A value of `tone`: the color behind the initials, or `auto` to make one from the name. */
export type AvatarTone = (typeof AVATAR_TONES)[number];

const SIZES: Record<AvatarSize, string> = {
  xs: "size-6 text-2xs",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
  "2xl": "size-20 text-xl",
  "3xl": "size-24 text-2xl",
};

/* The name's own color. The tint and the words are mixed into the theme's background and
   text, so they stay readable in every mode; the fill is always dark enough for white. */
const OWN_COLOR_CLASSES: Record<AvatarVariant, string> = {
  solid: "bg-(--avatar-color) text-white",
  soft: "bg-[color-mix(in_oklab,var(--avatar-color)_40%,var(--bg))] text-[color-mix(in_oklab,var(--avatar-color)_30%,var(--text))]",
  outline:
    "border border-[color-mix(in_oklab,var(--avatar-color)_70%,var(--text))] text-[color-mix(in_oklab,var(--avatar-color)_30%,var(--text))]",
};

/* Ported from @timonwa/app-utilities (string/get-initials-from-name): keep in step. */
interface GraphemeSegmenter {
  segment: (value: string) => Iterable<{ segment: string }>;
}
let graphemeSegmenter: GraphemeSegmenter | undefined;

/* Typed here, because an app whose tsconfig stops at ES2020 has no type for it. */
const { Segmenter } = Intl as {
  Segmenter?: new (
    locale: undefined,
    options: { granularity: "grapheme" },
  ) => GraphemeSegmenter;
};

/* The first user-perceived character: an emoji or an accented letter stays whole. */
function getFirstGrapheme(value: string): string {
  if (!Segmenter) return [...value][0] ?? "";
  graphemeSegmenter ??= new Segmenter(undefined, {
    granularity: "grapheme",
  });
  for (const { segment } of graphemeSegmenter.segment(value)) return segment;
  return "";
}

/* Casing with a locale's rules ("i" → "İ" in Turkish), or locale-free with none or an
   invalid one, so the runtime's own locale never changes the result. */
function toUpperCaseForLocale(value: string, locale: string | undefined) {
  if (!locale) return value.toUpperCase();
  try {
    return value.toLocaleUpperCase(locale);
  } catch {
    return value.toUpperCase();
  }
}

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

function getWordInitial(word: string, locale: string | undefined): string {
  const match = LETTER_OR_DIGIT.exec(word);
  if (!match) return "";
  /* Only the capital's first letter, so "ß" gives "S", not "SS". */
  return getFirstGrapheme(
    toUpperCaseForLocale(getFirstGrapheme(word.slice(match.index)), locale),
  );
}

/** The options `getInitialsFromName` takes. */
export interface GetInitialsFromNameOptions {
  /** The locale whose casing rules apply, such as `"tr"`. With none, or an invalid one, letters are uppercased without a locale. */
  locale?: string;
}

/**
 * Returns up to two initials, the first letter of the first and last words, uppercased:
 * `"Adeola Bisi Lawal"` gives `"AL"`. A name with no letter or digit gives `""`.
 */
export function getInitialsFromName(
  name: string | null | undefined,
  options: GetInitialsFromNameOptions | null = {},
): string {
  const locale = options?.locale;
  const initials = String(name ?? "")
    .normalize("NFC")
    .trim()
    .split(/\s+/)
    .map((word) => getWordInitial(word, locale))
    .filter(Boolean);
  const first = initials[0] ?? "";
  const last = initials.length > 1 ? (initials[initials.length - 1] ?? "") : "";
  return first + last;
}

/**
 * Returns the color `tone="auto"` makes for a name, as a CSS color. The hue can be any
 * around the wheel, so two people rarely share one, and the same name always gets the
 * same color, whatever its casing or outer spaces. White text is readable on every one.
 *
 * @example getAvatarColorFromName("Adeola Lawal")
 */
export function getAvatarColorFromName(name: string): string {
  /* FNV-1a, then a final mix, so names one letter apart land far from each other. */
  let hash = 2166136261;
  for (const char of name.normalize("NFC").trim().toLowerCase())
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  hash = (hash ^ (hash >>> 13)) >>> 0;
  /* Any hue, with some spread in strength and depth, held where white reads on it. */
  const hue = (hash % 3600) / 10;
  const chroma = 0.07 + ((hash >>> 12) % 80) / 1000;
  const lightness = 0.4 + ((hash >>> 20) % 110) / 1000;
  return `oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

/** The props an Avatar takes whether it renders a `<span>` or, with `href`, a link. */
export interface AvatarCommonProps {
  /** The photo's URL. Without one, or when it fails to load, the initials show. */
  src?: string | null;
  /** The person's name. It gives the initials, the color when `tone` is `auto`, and the accessible name. */
  name?: string;
  /**
   * The photo's alt text and the avatar's accessible name. Set `""` to hide an avatar from
   * screen readers when the person's name is beside it. One with `href` keeps its name.
   * @default The person's `name`
   */
  alt?: string;
  /** The accessible name when there's neither `name` nor `alt`, such as for the silhouette. */
  fallbackLabel?: string;
  /** Sets the diameter and the initials' text size together. */
  size?: AvatarSize;
  /** The corners. `full` makes a circle. */
  radius?: AvatarRadius;
  /** The color behind the initials. `auto` makes one from `name`, so a person keeps the same color everywhere. */
  tone?: AvatarTone;
  /** How the tone is painted behind the initials: as a fill, a tint, or an outline. */
  variant?: AvatarVariant;
  /** What shows when there's no photo or it fails, such as an icon, in place of the initials or the silhouette. */
  fallback?: ReactNode;
  /** Called with `loaded` or `error` when the photo finishes loading or fails, such as to log broken photo links. */
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void;
  /**
   * The image component for this avatar's photo, in place of the one an `ImageProvider` sets.
   * @default The ImageProvider's component, or "img"
   */
  imageAs?: ElementType;
}

/** Avatar's props: the common props, plus a `<span>`'s attributes, or an `<a>`'s when you pass `href`. */
export type AvatarProps =
  | (AvatarCommonProps &
      Omit<ComponentProps<"span">, "children"> & { href?: undefined })
  | (AvatarCommonProps &
      Omit<ComponentProps<"a">, "children"> & {
        /** Renders the avatar as a link to this address, such as the person's profile, through your router's link. */
        href: string;
        /**
         * Replaces the router link for this avatar, such as `"a"`.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
      });

/**
 * Shows a person's photo, or their initials when there's no photo or it fails to load,
 * or a silhouette when there's no name either. With `href`, it's a link, such as to the
 * person's profile.
 */
export function Avatar(props: AvatarProps) {
  const {
    src,
    name,
    alt,
    fallbackLabel = "Avatar",
    size = "md",
    radius = "full",
    tone = "auto",
    variant = "soft",
    fallback,
    onLoadingStatusChange,
    imageAs,
    className,
    style: callerStyle,
    ...rest
  } = props;
  const imageComponent = useImageComponent();
  const image = useImageLoadingStatus(src, onLoadingStatusChange);
  const showImage = image.status === "loading" || image.status === "loaded";
  const initials = name ? getInitialsFromName(name) : "";
  const ownColor =
    tone === "auto" && name ? getAvatarColorFromName(name) : undefined;

  const classes = cn(
    "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle font-semibold",
    SIZES[size],
    RADIUS_CLASSES[radius],
    /* The tone chip is always the backdrop, so transparent images (e.g.
		   illustrated avatars) sit on the same color initials would. */
    ownColor
      ? OWN_COLOR_CLASSES[variant]
      : LABEL_TONE_CLASSES[variant][tone === "auto" ? "neutral" : tone],
    rest.href !== undefined && cn("no-underline hover:opacity-80", FOCUS_RING),
    className,
  );
  const style = ownColor
    ? ({ "--avatar-color": ownColor, ...callerStyle } as CSSProperties)
    : callerStyle;
  const content = showImage ? (
    createElement(imageAs ?? imageComponent, {
      /* The photo, rendered through your image component. */
      "data-slot": "avatar-image",
      src: src ?? undefined,
      alt: alt ?? name ?? "",
      className: "size-full object-cover",
      ref: image.ref,
      onLoad: image.onLoad,
      onError: image.onError,
    })
  ) : fallback ? (
    fallback
  ) : initials ? (
    initials
  ) : (
    <svg
      /* The silhouette shown when there's no photo and no name. */
      data-slot="avatar-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[55%] opacity-80"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest as Omit<
      ComponentProps<"a">,
      "children"
    > & { href: string; linkAs?: ElementType };
    return (
      <Link
        /* The box holding the photo, the initials, or the silhouette. */
        data-slot="avatar"
        href={href}
        as={linkAs}
        /* A link needs a name even when the photo's alt is empty, so it never takes alt="" as hidden. */
        aria-label={alt || name || fallbackLabel}
        className={classes}
        style={style}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }
  return (
    <span
      /* The box holding the photo, the initials, or the silhouette. */
      data-slot="avatar"
      className={classes}
      style={style}
      {...(!showImage &&
        /* alt="" means decorative — hide it rather than expose an unnamed image. */
        (alt === ""
          ? { "aria-hidden": true as const }
          : { role: "img", "aria-label": alt ?? name ?? fallbackLabel }))}
      {...(rest as Omit<ComponentProps<"span">, "children">)}
    >
      {content}
    </span>
  );
}
