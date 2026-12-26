import type {
  CSSProperties,
  ElementType,
  HTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";

/** A value of `type`: the gradient's geometry, a straight line, a circle from the center or a sweep around it. */
export type GradientType = "linear" | "radial" | "conic";
/** A value of `direction`: the side or corner a `linear` gradient runs toward. */
export type GradientDirection =
  | "to top"
  | "to top right"
  | "to right"
  | "to bottom right"
  | "to bottom"
  | "to bottom left"
  | "to left"
  | "to top left";
/** A value of `preset`: a set of color stops from your theme's ramps, or `ambient` for its `--gradient-ambient`. */
export type GradientPreset =
  | "primary"
  | "primary-bold"
  | "secondary"
  | "secondary-bold"
  | "base"
  | "base-bold"
  | "primary-secondary"
  | "ambient";

/* Presets are token-only — a theme swap restyles every gradient. Soft presets
   stay in the 300–500 range; bold ones run 600–900 and are dark in BOTH modes,
   so pair bold backdrops with the ramp's 50 step for text (--color-primary-50),
   never with on-accent, which flips with the theme. */
const PRESETS: Record<GradientPreset, string[]> = {
  primary: [
    "var(--color-primary-300)",
    "var(--color-primary-400)",
    "var(--color-primary-500)",
  ],
  "primary-bold": [
    "var(--color-primary-600)",
    "var(--color-primary-700)",
    "var(--color-primary-900)",
  ],
  secondary: [
    "var(--color-secondary-300)",
    "var(--color-secondary-400)",
    "var(--color-secondary-500)",
  ],
  "secondary-bold": [
    "var(--color-secondary-600)",
    "var(--color-secondary-700)",
    "var(--color-secondary-900)",
  ],
  base: [
    "var(--color-base-300)",
    "var(--color-base-400)",
    "var(--color-base-500)",
  ],
  "base-bold": [
    "var(--color-base-700)",
    "var(--color-base-800)",
    "var(--color-base-950)",
  ],
  "primary-secondary": [
    "var(--color-primary-500)",
    "var(--color-secondary-500)",
  ],
  /* The theme's ambient gradient token, as an element background. */
  ambient: [],
};

function buildGradient(
  type: GradientType,
  direction: GradientDirection,
  colors: string[],
): string {
  const stops = colors.join(", ");
  if (type === "radial") return `radial-gradient(circle, ${stops})`;
  if (type === "conic") return `conic-gradient(from 140deg, ${stops})`;
  return `linear-gradient(${direction}, ${stops})`;
}

/** Props for `Gradient`: the rendered element's own props, plus the gradient's. */
export interface GradientProps extends HTMLAttributes<HTMLElement> {
  /** A ref to the rendered element. */
  ref?: Ref<HTMLElement>;
  /** What sits on the gradient, or the text it paints when `clipText` is set. */
  children?: ReactNode;
  /** The gradient's geometry: `linear`, `radial` from the center or `conic` around it. */
  type?: GradientType;
  /* Directions are physical by CSS's nature, fine for decoration; avoid
	   encoding reading-order meaning in a gradient. */
  /** The side or corner a `linear` gradient runs toward. It stays the same in right-to-left layouts, and `radial` and `conic` ignore it. */
  direction?: GradientDirection;
  /** The color stops, from your theme's ramps, so changing the theme changes every gradient. */
  preset?: GradientPreset;
  /** Your own color stops, as any CSS colors such as `var(--color-info-400)`. They replace `preset`. */
  colors?: string[];
  /** Paints the gradient through the text of `children` instead of behind it, for a gradient heading. */
  clipText?: boolean;
  /** The element to render, such as `section` or `h2`. */
  as?: ElementType;
}

/** Paints a decorative gradient from your theme's colors behind its content, or through its text, for section backdrops and gradient headings. */
export function Gradient({
  children,
  type = "linear",
  direction = "to bottom right",
  preset = "primary",
  colors,
  clipText = false,
  as: Tag = "div",
  className,
  style,
  ...props
}: GradientProps) {
  const stops = colors ?? PRESETS[preset];
  const background =
    preset === "ambient" && !colors
      ? "var(--gradient-ambient)"
      : buildGradient(type, direction, stops);

  const gradientStyle: CSSProperties = clipText
    ? {
        backgroundImage: background,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }
    : { background };

  return (
    <Tag
      /* The element the gradient is painted on. */
      data-slot="gradient"
      className={cn(
        /* forced-colors drops background images, so transparent text would
				   vanish — fall back to the system text color there. */
        clipText &&
          "inline-block forced-colors:bg-none forced-colors:text-[CanvasText]",
        className,
      )}
      style={{ ...gradientStyle, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}
