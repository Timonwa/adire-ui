import type {
	CSSProperties,
	ElementType,
	HTMLAttributes,
	ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

export type GradientType = "linear" | "radial" | "conic";
export type GradientDirection =
	| "to top"
	| "to top right"
	| "to right"
	| "to bottom right"
	| "to bottom"
	| "to bottom left"
	| "to left"
	| "to top left";
export type GradientPreset =
	| "primary"
	| "primary-bold"
	| "secondary"
	| "secondary-bold"
	| "foundation"
	| "foundation-bold"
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
	foundation: [
		"var(--color-foundation-300)",
		"var(--color-foundation-400)",
		"var(--color-foundation-500)",
	],
	"foundation-bold": [
		"var(--color-foundation-700)",
		"var(--color-foundation-800)",
		"var(--color-foundation-950)",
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

export interface GradientProps extends HTMLAttributes<HTMLElement> {
	children?: ReactNode;
	type?: GradientType;
	/* Directions are physical by CSS's nature — fine for decoration; avoid
	   encoding reading-order meaning in a gradient. */
	direction?: GradientDirection;
	preset?: GradientPreset;
	/** Custom stops (any CSS colors, ideally tokens via var()); overrides preset. */
	colors?: string[];
	/** Paint the gradient through the text instead of behind it. */
	clipText?: boolean;
	/** Rendered element. */
	as?: ElementType;
}

/** Token-driven decorative gradient — section backdrops, hero washes, gradient headings. */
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
