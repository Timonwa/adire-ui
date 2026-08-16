import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
export type ButtonRadius = "md" | "lg" | "pill";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent shadow-cta hover:bg-accent-strong",
  secondary:
    "border border-accent-soft bg-transparent text-text hover:border-accent hover:text-accent",
  ghost: "text-muted hover:bg-accent-soft hover:text-accent",
  link: "text-accent underline-offset-4 hover:text-accent-strong hover:underline",
  danger: "bg-danger text-on-danger hover:opacity-90",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-sm",
  md: "h-9 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-6",
  icon: "h-10 w-10",
};

const RADII: Record<ButtonRadius, string> = {
  md: "rounded-md",
  lg: "rounded-lg",
  pill: "rounded-full",
};

const BASE =
  "inline-flex items-center justify-center whitespace-nowrap font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50";

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  radius?: ButtonRadius;
  fullWidth?: boolean;
  className?: string;
}

/** The button styling alone — for anything that must look like a button without being one. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  radius = "pill",
  fullWidth = false,
  className,
}: ButtonStyleProps = {}): string {
  return cn(
    BASE,
    VARIANTS[variant],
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
  | (ButtonCommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
  | (ButtonCommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string });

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
    variant = "primary",
    size = "md",
    radius = "pill",
    fullWidth = false,
    loading = false,
    className,
    children,
    ...rest
  } = props;
  const classes = buttonClasses({ variant, size, radius, fullWidth, className });
  const content = (
    <>
      {loading && <Spinner />}
      {children}
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
    };
    return (
      <a href={href} className={classes} aria-busy={loading || undefined} {...anchorProps}>
        {content}
      </a>
    );
  }

  const { type = "button", disabled, ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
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
