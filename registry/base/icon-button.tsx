import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import {
	buttonClasses,
	type ButtonRadius,
	type ButtonSize,
	type ButtonTone,
	type ButtonVariant,
} from "@/components/ui/base/button";

export type IconButtonVariant = ButtonVariant;
export type IconButtonTone = ButtonTone;
export type IconButtonSize = ButtonSize;
export type IconButtonRadius = ButtonRadius;

/* Square boxes matching Button's height ladder; the icon scales with the box. */
const SIZES: Record<IconButtonSize, string> = {
	xs: "size-7 [&_svg]:size-3.5",
	sm: "size-8 [&_svg]:size-4",
	md: "size-10 [&_svg]:size-5",
	lg: "size-11 [&_svg]:size-5",
	xl: "size-12 [&_svg]:size-6",
	"2xl": "size-14 [&_svg]:size-7",
	"3xl": "size-16 [&_svg]:size-8",
};

interface IconButtonCommonProps {
	/**
	 * Accessible name — REQUIRED. An icon-only control is meaningless to a
	 * screen reader without it ("button" tells a user nothing).
	 */
	label: string;
	variant?: IconButtonVariant;
	tone?: IconButtonTone;
	size?: IconButtonSize;
	radius?: IconButtonRadius;
	loading?: boolean;
}

/** With `href` it renders as an anchor, same as Button. */
export type IconButtonProps =
	| (IconButtonCommonProps &
			Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
				href?: undefined;
			})
	| (IconButtonCommonProps &
			Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "aria-label"> & {
				href: string;
			});

/* Same spinner as Button; the spinner component (base tier, at "s") will
   consolidate both copies when it lands. */
function Spinner() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className="animate-spin"
		>
			<circle
				className="opacity-25"
				cx="12"
				cy="12"
				r="10"
				stroke="currentColor"
				strokeWidth="4"
			/>
			<path
				className="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
			/>
		</svg>
	);
}

/** Square button for a single icon — the label is the screen reader's text. */
export function IconButton(props: IconButtonProps) {
	const {
		label,
		variant = "ghost",
		tone = "neutral",
		size = "md",
		radius = "full",
		loading = false,
		className,
		children,
		...rest
	} = props;
	const classes = cn(
		buttonClasses({ variant, tone, radius }),
		/* Square sizing replaces Button's text-driven padding. */
		"p-0",
		SIZES[size],
		className,
	);
	const content = loading ? <Spinner /> : children;

	if (rest.href !== undefined) {
		const { href, ...anchorProps } =
			rest as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
		return (
			<a
				href={href}
				aria-label={label}
				className={classes}
				aria-busy={loading || undefined}
				{...anchorProps}
			>
				{content}
			</a>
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
			aria-label={label}
			className={classes}
			disabled={disabled || loading}
			aria-busy={loading || undefined}
			{...buttonProps}
		>
			{content}
		</button>
	);
}
