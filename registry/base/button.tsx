"use client";

import type {
	AnchorHTMLAttributes,
	ElementType,
	ButtonHTMLAttributes,
	ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import {
	DISABLED,
	FOCUS_RING,
	RADII,
	type Radius,
	type Size,
	type Tone,
} from "@/lib/utils/scales";
import { Link } from "@/components/ui/base/link";
import { Spinner } from "@/components/ui/base/spinner";

/** How an interactive control is painted, loudest first. */
export const INTERACTIVE_VARIANTS = [
	"solid",
	"soft",
	"outline",
	"ghost",
	"link",
] as const;
export type ButtonVariant = (typeof INTERACTIVE_VARIANTS)[number];
export type ButtonTone = Tone;
export type ButtonSize = Size;
export type ButtonRadius = Radius;

/* Local, and interactive: five variants each carrying hover and active states,
   which the passive matrices in scales have no business describing. */
const VARIANTS: Record<ButtonVariant, Record<ButtonTone, string>> = {
	solid: {
		primary: "bg-accent text-on-accent shadow-cta hover:bg-accent-strong",
		secondary: "bg-secondary text-on-secondary hover:bg-secondary-strong",
		neutral: "bg-neutral-tone text-on-neutral hover:bg-neutral-strong",
		success: "bg-success text-on-success hover:bg-success-strong",
		warning: "bg-warning text-on-warning hover:bg-warning-strong",
		danger: "bg-danger text-on-danger hover:bg-danger-strong",
		info: "bg-info text-on-info hover:bg-info-strong",
	},
	soft: {
		primary: "bg-accent-soft text-accent-strong hover:bg-accent-soft-hover",
		secondary:
			"bg-secondary-soft text-secondary-strong hover:bg-secondary-soft-hover",
		neutral: "bg-neutral-soft text-text hover:bg-neutral-soft-hover",
		success: "bg-success-soft text-success-text hover:bg-success-soft-hover",
		warning: "bg-warning-soft text-warning-text hover:bg-warning-soft-hover",
		danger: "bg-danger-soft text-danger-text hover:bg-danger-soft-hover",
		info: "bg-info-soft text-info-text hover:bg-info-soft-hover",
	},
	outline: {
		primary: "border border-accent text-accent-strong hover:bg-accent-soft",
		secondary:
			"border border-secondary text-secondary-strong hover:bg-secondary-soft",
		neutral: "border border-border-strong text-text hover:bg-neutral-soft",
		success: "border border-success text-success-text hover:bg-success-soft",
		warning:
			"border border-warning-border text-warning-text hover:bg-warning-soft",
		danger: "border border-danger text-danger-text hover:bg-danger-soft",
		info: "border border-info text-info-text hover:bg-info-soft",
	},
	ghost: {
		primary: "text-accent-strong hover:bg-accent-soft",
		secondary: "text-secondary-strong hover:bg-secondary-soft",
		neutral: "text-muted hover:bg-neutral-soft hover:text-text",
		success: "text-success-text hover:bg-success-soft",
		warning: "text-warning-text hover:bg-warning-soft",
		danger: "text-danger-text hover:bg-danger-soft",
		info: "text-info-text hover:bg-info-soft",
	},
	link: {
		primary: "text-accent-strong underline-offset-4 hover:underline",
		secondary: "text-secondary-strong underline-offset-4 hover:underline",
		neutral: "text-text underline-offset-4 hover:underline",
		success: "text-success-text underline-offset-4 hover:underline",
		warning: "text-warning-text underline-offset-4 hover:underline",
		danger: "text-danger-text underline-offset-4 hover:underline",
		info: "text-info-text underline-offset-4 hover:underline",
	},
};

const SIZES: Record<ButtonSize, string> = {
	xs: "h-7 gap-1 px-2.5 text-xs",
	sm: "h-8 gap-1.5 px-3 text-sm",
	md: "h-10 gap-2 px-4 text-sm",
	lg: "h-11 gap-2 px-5 text-base",
	xl: "h-12 gap-2.5 px-6 text-base",
	"2xl": "h-14 gap-3 px-8 text-lg",
	"3xl": "h-16 gap-3 px-10 text-xl",
};

const BASE = `inline-flex items-center justify-center whitespace-nowrap font-semibold transition-colors ${FOCUS_RING} ${DISABLED}`;

export interface ButtonStyleProps {
	variant?: ButtonVariant;
	tone?: ButtonTone;
	size?: ButtonSize;
	/** Defaults to `md`, the step form fields use, so a button beside an input shares its corners. */
	radius?: ButtonRadius;
	fullWidth?: boolean;
	className?: string;
}

/** The button styling alone — for anything that must look like a button without being one. */
export function buttonClasses({
	variant = "solid",
	tone = "primary",
	size = "md",
	radius = "md",
	fullWidth = false,
	className,
}: ButtonStyleProps = {}): string {
	return cn(
		BASE,
		VARIANTS[variant][tone],
		SIZES[size],
		RADII[radius],
		fullWidth && "w-full",
		className,
	);
}

export interface ButtonCommonProps extends ButtonStyleProps {
	loading?: boolean;
	/** Required: a button with no content has no accessible name. */
	children: ReactNode;
}

/** With `href` the button renders as an anchor, so links never nest a button inside an `<a>`. */
export type ButtonProps =
	| (ButtonCommonProps &
			ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
	| (ButtonCommonProps &
			AnchorHTMLAttributes<HTMLAnchorElement> & {
				href: string;
				/** Router link for this instance; the default lives in link.tsx. */
				linkAs?: ElementType;
			});

export function Button(props: ButtonProps) {
	const {
		variant = "solid",
		tone = "primary",
		size = "md",
		radius = "md",
		fullWidth = false,
		loading = false,
		className,
		children,
		...rest
	} = props;
	const classes = buttonClasses({
		variant,
		tone,
		size,
		radius,
		fullWidth,
		className,
	});
	const content = (
		<>
			{/* size-[1em] — the spinner scales with the button's text size. */}
			{loading && <Spinner className="size-[1em]" />}
			{children}
		</>
	);

	if (rest.href !== undefined) {
		const { href, linkAs, ...anchorProps } =
			rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
				href: string;
				linkAs?: ElementType;
			};
		return (
			<Link
				as={linkAs}
				href={href}
				className={classes}
				aria-busy={loading || undefined}
				{...anchorProps}
			>
				{content}
			</Link>
		);
	}

	const {
		type = "button",
		disabled,
		...buttonProps
	} = rest as ButtonHTMLAttributes<HTMLButtonElement>;
	return (
		<button
			type={type}
			className={classes}
			/* Stays focusable while loading: disabling drops focus to <body> and
			   silences aria-busy. Activation is swallowed instead. */
			disabled={disabled}
			aria-disabled={loading || undefined}
			aria-busy={loading || undefined}
			{...buttonProps}
			/* After the spread, so the guard cannot be overwritten. preventDefault
			   also stops a submit button from submitting mid-request. */
			onClick={(event) => {
				if (loading) {
					event.preventDefault();
					return;
				}
				buttonProps.onClick?.(event);
			}}
		>
			{content}
		</button>
	);
}
