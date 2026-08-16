import type {
	AnchorHTMLAttributes,
	ButtonHTMLAttributes,
	ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "link";
export type ButtonTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type ButtonRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

/* variant = how it's painted; tone = which color family. Every entry resolves
   from semantic tokens only, so all 35 combinations are dark-aware for free. */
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

const RADII: Record<ButtonRadius, string> = {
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

const BASE =
	"inline-flex items-center justify-center whitespace-nowrap font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:pointer-events-none disabled:opacity-50";

interface ButtonStyleProps {
	variant?: ButtonVariant;
	tone?: ButtonTone;
	size?: ButtonSize;
	radius?: ButtonRadius;
	fullWidth?: boolean;
	className?: string;
}

/** The button styling alone — for anything that must look like a button without being one. */
export function buttonClasses({
	variant = "solid",
	tone = "primary",
	size = "md",
	radius = "pill",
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

interface ButtonCommonProps extends ButtonStyleProps {
	loading?: boolean;
	children?: ReactNode;
}

/** With `href` the button renders as an anchor, so links never nest a button inside an `<a>`. */
export type ButtonProps =
	| (ButtonCommonProps &
			ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
	| (ButtonCommonProps &
			AnchorHTMLAttributes<HTMLAnchorElement> & { href: string });

function Spinner() {
	return (
		<svg
			className="size-4 animate-spin"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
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

export function Button(props: ButtonProps) {
	const {
		variant = "solid",
		tone = "primary",
		size = "md",
		radius = "pill",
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
			{loading && <Spinner />}
			{children}
		</>
	);

	if (rest.href !== undefined) {
		const { href, ...anchorProps } =
			rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
				href: string;
			};
		return (
			<a
				href={href}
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
			className={classes}
			disabled={disabled || loading}
			aria-busy={loading || undefined}
			{...buttonProps}
		>
			{content}
		</button>
	);
}
