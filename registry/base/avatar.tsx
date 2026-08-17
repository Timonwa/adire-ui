"use client";

import { useState } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type AvatarRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";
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
	xs: "size-6 text-[0.625rem]",
	sm: "size-8 text-xs",
	md: "size-10 text-sm",
	lg: "size-12 text-base",
	xl: "size-16 text-lg",
	"2xl": "size-20 text-xl",
	"3xl": "size-24 text-2xl",
};

const RADII: Record<AvatarRadius, string> = {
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

/* Initials chips use the soft tone treatment so they read as identity, not action. */
const TONES: Record<Exclude<AvatarTone, "auto">, string> = {
	primary: "bg-accent-soft text-accent-strong",
	secondary: "bg-secondary-soft text-secondary-strong",
	neutral: "bg-neutral-soft text-text",
	success: "bg-success-soft text-success-text",
	warning: "bg-warning-soft text-warning-text",
	danger: "bg-danger-soft text-danger-text",
	info: "bg-info-soft text-info-text",
};

const TONE_ORDER = Object.keys(TONES) as Array<Exclude<AvatarTone, "auto">>;

/** First letter of the first and last words — "Ada Byron Lovelace" → "AL". */
function initialsFromName(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "";
	const first = words[0][0] ?? "";
	const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
	return (first + last).toUpperCase();
}

/** Deterministic tone from the name, so the same person is always the same color. */
function toneFromName(name: string): Exclude<AvatarTone, "auto"> {
	let hash = 0;
	for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
	return TONE_ORDER[hash % TONE_ORDER.length];
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
	/** Image URL — wins over initials while it loads successfully. */
	src?: string | null;
	/** Person's name — drives initials, the auto tone, and the default alt text. */
	name?: string;
	/** Image alt; defaults to the name. */
	alt?: string;
	size?: AvatarSize;
	radius?: AvatarRadius;
	/** Initials-chip color; "auto" derives a stable tone from the name. */
	tone?: AvatarTone;
}

/**
 * Identity fallback ladder: image → initials → generic silhouette. A failed
 * image falls back to initials automatically instead of a broken-image glyph.
 */
export function Avatar({
	src,
	name,
	alt,
	size = "md",
	radius = "full",
	tone = "auto",
	className,
	...props
}: AvatarProps) {
	const [imageFailed, setImageFailed] = useState(false);
	const showImage = Boolean(src) && !imageFailed;
	const initials = name ? initialsFromName(name) : "";
	const resolvedTone =
		tone === "auto" ? (name ? toneFromName(name) : "neutral") : tone;

	return (
		<span
			className={cn(
				"inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle font-semibold",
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
					: { role: "img", "aria-label": alt ?? name ?? "Avatar" }))}
			{...props}
		>
			{showImage ? (
				<img
					src={src ?? undefined}
					alt={alt ?? name ?? ""}
					className="size-full object-cover"
					onError={() => setImageFailed(true)}
				/>
			) : initials ? (
				initials
			) : (
				<svg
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
