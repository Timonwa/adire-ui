import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
	IconButton,
	type IconButtonSize,
} from "@/components/ui/base/icon-button";

export type AlertVariant = "solid" | "soft" | "outline";
export type AlertTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type AlertSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type AlertRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";
/** How assertively a screen reader interrupts when the alert appears. */
export type AlertLive = "off" | "polite" | "assertive";
export type AlertHeadingLevel = 2 | 3 | 4 | 5 | 6;

/* Same three passive variants as Badge and Accordion — an alert is read. */
const VARIANTS: Record<AlertVariant, Record<AlertTone, string>> = {
	solid: {
		primary: "bg-accent text-on-accent",
		secondary: "bg-secondary text-on-secondary",
		neutral: "bg-neutral-tone text-on-neutral",
		success: "bg-success text-on-success",
		warning: "bg-warning text-on-warning",
		danger: "bg-danger text-on-danger",
		info: "bg-info text-on-info",
	},
	soft: {
		primary: "bg-accent-soft text-text",
		secondary: "bg-secondary-soft text-text",
		neutral: "bg-neutral-soft text-text",
		success: "bg-success-soft text-success-text",
		warning: "bg-warning-soft text-warning-text",
		danger: "bg-danger-soft text-danger-text",
		info: "bg-info-soft text-info-text",
	},
	outline: {
		primary: "border border-accent text-text",
		secondary: "border border-secondary text-text",
		neutral: "border border-border-strong text-text",
		success: "border border-success text-success-text",
		warning: "border border-warning-border text-warning-text",
		danger: "border border-danger text-danger-text",
		info: "border border-info text-info-text",
	},
};

const SIZES: Record<
	AlertSize,
	{
		box: string;
		gap: string;
		icon: string;
		/* Forces the dismiss glyph to the same size as the leading icon — the
		   button's own box ladder would otherwise drift apart from it. */
		dismissIcon: string;
		text: string;
		dismiss: IconButtonSize;
	}
> = {
	xs: {
		box: "p-2",
		gap: "gap-1.5",
		icon: "size-3.5",
		dismissIcon: "[&_svg]:size-3.5",
		text: "text-xs",
		dismiss: "xs",
	},
	sm: {
		box: "p-2.5",
		gap: "gap-2",
		icon: "size-4",
		dismissIcon: "[&_svg]:size-4",
		text: "text-sm",
		dismiss: "xs",
	},
	md: {
		box: "p-3",
		gap: "gap-2.5",
		icon: "size-5",
		dismissIcon: "[&_svg]:size-5",
		text: "text-sm",
		dismiss: "sm",
	},
	lg: {
		box: "p-3.5",
		gap: "gap-3",
		icon: "size-5",
		dismissIcon: "[&_svg]:size-5",
		text: "text-base",
		dismiss: "sm",
	},
	xl: {
		box: "p-4",
		gap: "gap-3",
		icon: "size-6",
		dismissIcon: "[&_svg]:size-6",
		text: "text-base",
		dismiss: "md",
	},
	"2xl": {
		box: "p-5",
		gap: "gap-4",
		icon: "size-7",
		dismissIcon: "[&_svg]:size-7",
		text: "text-lg",
		dismiss: "md",
	},
	"3xl": {
		box: "p-6",
		gap: "gap-4",
		icon: "size-8",
		dismissIcon: "[&_svg]:size-8",
		text: "text-xl",
		dismiss: "lg",
	},
};

const RADII: Record<AlertRadius, string> = {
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

const ICON_PATHS: Partial<Record<AlertTone, ReactNode>> = {
	success: <path d="M20 6 9 17l-5-5" />,
	warning: (
		<>
			<path d="M12 9v4" />
			<path d="M12 17h.01" />
			<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
		</>
	),
	danger: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="m15 9-6 6" />
			<path d="m9 9 6 6" />
		</>
	),
	info: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 16v-4" />
			<path d="M12 8h.01" />
		</>
	),
};

const ROLES: Record<AlertLive, "alert" | "status" | undefined> = {
	off: undefined,
	polite: "status",
	assertive: "alert",
};

export interface AlertProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"title"
> {
	/** Short lead line. Plain text by default — pass headingLevel to make it a heading. */
	title?: ReactNode;
	/**
	 * Promotes the title into a real heading. Leave unset for ordinary banners:
	 * a notification isn't a document section, and an h3 per error would clutter
	 * the page outline a screen reader navigates by.
	 */
	headingLevel?: AlertHeadingLevel;
	variant?: AlertVariant;
	tone?: AlertTone;
	size?: AlertSize;
	radius?: AlertRadius;
	/**
	 * Announcement behaviour. Keep "off" for an alert that is already on the page
	 * at load — a live region there announces nothing useful. Use "polite" for
	 * results and confirmations, "assertive" only for errors that interrupt.
	 */
	live?: AlertLive;
	/** Icon slot — a tone-appropriate default for the semantic tones, or false for none. */
	icon?: ReactNode | false;
	/** Buttons or links, rendered under the message. */
	actions?: ReactNode;
	/** Shows a dismiss button. Removing the alert is the caller's to do. */
	onDismiss?: () => void;
	/** Accessible name for the dismiss button. */
	dismissLabel?: string;
}

/**
 * Inline message banner — variant × tone, optional icon, actions and dismissal.
 * Tone is never the only carrier of meaning: the icon and the words say it too,
 * so it still reads for a colorblind user and in forced-colors mode.
 */
export function Alert({
	title,
	headingLevel,
	variant = "soft",
	tone = "info",
	size = "md",
	radius = "lg",
	live = "off",
	icon,
	actions,
	onDismiss,
	dismissLabel = "Dismiss",
	className,
	children,
	...props
}: AlertProps) {
	const sizes = SIZES[size];
	const defaultIcon = ICON_PATHS[tone];
	const showIcon = icon !== false && (icon || defaultIcon);
	const Title = headingLevel ? (`h${headingLevel}` as const) : "p";

	return (
		<div
			role={ROLES[live]}
			className={cn(
				"flex",
				sizes.box,
				sizes.gap,
				sizes.text,
				VARIANTS[variant][tone],
				RADII[radius],
				/* forced-colors drops the background, so the tone would vanish; the
				   border keeps the banner readable as a distinct block. */
				"forced-colors:border forced-colors:border-[CanvasText]",
				className,
			)}
			{...props}
		>
			{showIcon ? (
				icon ? (
					<span aria-hidden="true" className={cn("shrink-0", sizes.icon)}>
						{icon}
					</span>
				) : (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
						className={cn("shrink-0", sizes.icon)}
					>
						{defaultIcon}
					</svg>
				)
			) : null}

			<div className={cn("flex min-w-0 flex-1 flex-col", sizes.gap)}>
				{title && (
					<Title className="font-semibold text-inherit [font-size:inherit]">
						{title}
					</Title>
				)}
				{children && <div className="min-w-0">{children}</div>}
				{actions && (
					<div className="flex flex-wrap items-center gap-2">{actions}</div>
				)}
			</div>

			{onDismiss && (
				<IconButton
					label={dismissLabel}
					onClick={onDismiss}
					variant="ghost"
					tone="neutral"
					size={sizes.dismiss}
					/* currentColor tracks whichever variant is painted — a fixed tone
					   would disappear on a solid surface. */
					className={cn(
						"shrink-0 text-current hover:bg-current/10 focus-visible:outline-current",
						sizes.dismissIcon,
					)}
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</IconButton>
			)}
		</div>
	);
}
