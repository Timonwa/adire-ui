"use client";

import { createElement } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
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
/** A value of `variant`: how the tone is painted behind the initials, as a fill, a tint or an outline. */
export type AvatarVariant = PassiveVariant;
/** The values of `tone`: `auto`, which picks a color from the name, then every tone. */
export const AVATAR_TONES = [
  "auto",
  "primary",
  "secondary",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
/** A value of `tone`: the color behind the initials, or `auto` to pick one from the name. */
export type AvatarTone = (typeof AVATAR_TONES)[number];
/** A tone `auto` can pick: any value of `tone` but `auto`. */
export type AvatarPickedTone = Exclude<AvatarTone, "auto">;

const SIZES: Record<AvatarSize, string> = {
  xs: "size-6 text-2xs",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
  "2xl": "size-20 text-xl",
  "3xl": "size-24 text-2xl",
};

const TONE_ORDER = AVATAR_TONES.filter(
  (tone): tone is AvatarPickedTone => tone !== "auto",
);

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
 * `"Ada Byron Lovelace"` gives `"AL"`. A name with no letter or digit gives `""`.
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

/** The options `getAvatarToneFromName` takes. */
export interface AvatarToneOptions {
  /** The tones to pick from, such as only the brand tones. An empty list picks `neutral`. */
  tones?: readonly AvatarPickedTone[];
}

/** Returns the tone `tone="auto"` picks for a name, so the same name always gets the same color. */
export function getAvatarToneFromName(
  name: string,
  { tones = TONE_ORDER }: AvatarToneOptions = {},
): AvatarPickedTone {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return tones[hash % tones.length] ?? "neutral";
}

/** The props an Avatar takes whether it renders a `<span>` or, with `href`, a link. */
export interface AvatarCommonProps {
  /** The photo's URL. It shows in place of the initials unless it fails to load. */
  src?: string | null;
  /** The person's name. It gives the initials, the color when `tone` is `auto`, and the default `alt`. */
  name?: string;
  /** The photo's alt text and the avatar's accessible name, defaulting to `name`. Set `""` to hide a decorative avatar from screen readers. */
  alt?: string;
  /** The accessible name when there's neither `name` nor `alt`, such as for the silhouette. */
  fallbackLabel?: string;
  /** Sets the diameter and the initials' text size together. */
  size?: AvatarSize;
  /** The corners. Defaults to `full`, a circle. */
  radius?: AvatarRadius;
  /** The color behind the initials. `auto` picks one from `name`, so a person keeps the same color everywhere. */
  tone?: AvatarTone;
  /**
   * The tones `tone="auto"` picks from, such as only the brand tones, so no avatar reads as a status.
   * @default Every tone but auto
   */
  allowedTones?: readonly AvatarPickedTone[];
  /** How the tone is painted. The default tint reads as identity rather than an action. */
  variant?: AvatarVariant;
  /** What shows when there's no photo or it fails, such as an icon, in place of the initials or the silhouette. */
  fallback?: ReactNode;
  /** Called when the photo finishes loading or fails, such as to log broken photo links. */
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
    allowedTones,
    variant = "soft",
    fallback,
    onLoadingStatusChange,
    imageAs,
    className,
    ...rest
  } = props;
  const imageComponent = useImageComponent();
  const image = useImageLoadingStatus(src, onLoadingStatusChange);
  const showImage = image.status === "loading" || image.status === "loaded";
  const initials = name ? getInitialsFromName(name) : "";
  const resolvedTone =
    tone === "auto"
      ? name
        ? getAvatarToneFromName(name, { tones: allowedTones })
        : "neutral"
      : tone;

  const classes = cn(
    "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle font-semibold",
    SIZES[size],
    RADIUS_CLASSES[radius],
    /* The tone chip is always the backdrop, so transparent images (e.g.
		   illustrated avatars) sit on the same color initials would. */
    LABEL_TONE_CLASSES[variant][resolvedTone],
    rest.href !== undefined && cn("no-underline hover:opacity-80", FOCUS_RING),
    className,
  );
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
        /* The box holding the photo, the initials or the silhouette. */
        data-slot="avatar"
        href={href}
        as={linkAs}
        /* A link needs a name even when the photo's alt is empty, so it never takes alt="" as hidden. */
        aria-label={alt || name || fallbackLabel}
        className={classes}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }
  return (
    <span
      /* The box holding the photo, the initials or the silhouette. */
      data-slot="avatar"
      className={classes}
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
