"use client";

import { createElement, useState } from "react";
import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils/cn";
import { RADII, type Radius, type Size } from "@/lib/utils/scales";
import { useImageComponent } from "@/ui/base/image";

export type AvatarSize = Size;
export type AvatarRadius = Radius;
export type AvatarTone =
  | "auto"
  | "primary"
  | "secondary"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

const SIZES: Record<AvatarSize, string> = {
  xs: "size-6 text-2xs",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
  "2xl": "size-20 text-xl",
  "3xl": "size-24 text-2xl",
};

/* Initials chips use the soft tone treatment so they read as identity, not action. */
const TONES: Record<Exclude<AvatarTone, "auto">, string> = {
  primary: "bg-accent-soft text-accent-text",
  secondary: "bg-secondary-soft text-secondary-text",
  neutral: "bg-neutral-soft text-text",
  success: "bg-success-soft text-success-text",
  warning: "bg-warning-soft text-warning-text",
  danger: "bg-danger-soft text-danger-text",
  info: "bg-info-soft text-info-text",
};

const TONE_ORDER = Object.keys(TONES) as Array<Exclude<AvatarTone, "auto">>;

/* Ported from @timonwa/app-utilities (string/get-initials-from-name): keep in step. */
let graphemeSegmenter: Intl.Segmenter | undefined;

/* The first user-perceived character: an emoji or an accented letter stays whole. */
function getFirstGrapheme(value: string): string {
  if (typeof Intl.Segmenter !== "function") return [...value][0] ?? "";
  graphemeSegmenter ??= new Intl.Segmenter(undefined, {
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

export interface GetInitialsFromNameOptions {
  /** Casing rules, such as "tr"; none or an invalid one gives locale-free casing. */
  locale?: string;
}

/**
 * Up to two initials: the first letter of the first and last words, uppercased —
 * "Ada Byron Lovelace" → "AL". A name with no letter or digit gives "".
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

/** Deterministic tone from the name, so the same person is always the same color. */
export function getAvatarToneFromName(
  name: string,
): Exclude<AvatarTone, "auto"> {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return TONE_ORDER[hash % TONE_ORDER.length] ?? "neutral";
}

export interface AvatarProps extends ComponentProps<"span"> {
  /** Image URL — wins over initials while it loads successfully. */
  src?: string | null;
  /** Person's name — drives initials, the auto tone, and the default alt text. */
  name?: string;
  /** Image alt; defaults to the name. */
  alt?: string;
  /** The accessible name when there's neither a name nor an alt ("Avatar"). */
  fallbackLabel?: string;
  size?: AvatarSize;
  radius?: AvatarRadius;
  /** Initials-chip color; "auto" derives a stable tone from the name. */
  tone?: AvatarTone;
  /** Overrides the ImageProvider's image component for this avatar's picture. */
  imageAs?: ElementType;
}

/**
 * Identity fallback ladder: image → initials → generic silhouette. A failed
 * image falls back to initials automatically instead of a broken-image glyph.
 */
export function Avatar({
  src,
  name,
  alt,
  fallbackLabel = "Avatar",
  size = "md",
  radius = "full",
  tone = "auto",
  imageAs,
  className,
  ...props
}: AvatarProps) {
  const imageComponent = useImageComponent();
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(src) && !imageFailed;
  const initials = name ? getInitialsFromName(name) : "";
  const resolvedTone =
    tone === "auto" ? (name ? getAvatarToneFromName(name) : "neutral") : tone;

  return (
    <span
      data-slot="avatar"
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle font-semibold",
        SIZES[size],
        RADII[radius],
        /* The tone chip is always the backdrop, so transparent images (e.g.
				   illustrated avatars) sit on the same color initials would. */
        TONES[resolvedTone],
        className,
      )}
      {...(!showImage &&
        /* alt="" means decorative — hide it rather than expose an unnamed image. */
        (alt === ""
          ? { "aria-hidden": true as const }
          : { role: "img", "aria-label": alt ?? name ?? fallbackLabel }))}
      {...props}
    >
      {showImage ? (
        createElement(imageAs ?? imageComponent, {
          "data-slot": "avatar-image",
          src: src ?? undefined,
          alt: alt ?? name ?? "",
          className: "size-full object-cover",
          onError: () => setImageFailed(true),
        })
      ) : initials ? (
        initials
      ) : (
        <svg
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
      )}
    </span>
  );
}
