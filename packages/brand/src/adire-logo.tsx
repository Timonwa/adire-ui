import type { ComponentProps } from "react";
import {
  ADIRE_LOGO_PALETTES,
  LOGO_VIEWBOX,
  MARK_RADIUS,
  MARK_SIZE,
  RING_RADII,
  RING_STROKE_WIDTH,
  WORDMARK_PATH,
} from "./adire-logo-paths";

/** `logo` is the mark with the name beside it; `icon` is the mark alone. */
export const ADIRE_LOGO_VARIANTS = ["logo", "icon"] as const;
export type AdireLogoVariant = (typeof ADIRE_LOGO_VARIANTS)[number];

/* Named for the artwork's color, as the files are: dark on light backgrounds, light on dark. */
export const ADIRE_LOGO_COLORS = ["dark", "light"] as const;
export type AdireLogoColor = (typeof ADIRE_LOGO_COLORS)[number];

export interface AdireLogoArtworkProps {
  variant?: AdireLogoVariant;
  color?: AdireLogoColor;
}

export const getAdireLogoViewBox = (variant: AdireLogoVariant) =>
  variant === "logo" ? LOGO_VIEWBOX : `0 0 ${MARK_SIZE} ${MARK_SIZE}`;

/**
 * The tile, the two rings and the name, as SVG children. The colors are the brand's
 * literal values, never theme tokens, so the logo looks the same in every theme.
 */
export function AdireLogoArtwork({
  variant = "logo",
  color = "dark",
}: AdireLogoArtworkProps) {
  const palette = ADIRE_LOGO_PALETTES[color];
  const center = MARK_SIZE / 2;
  return (
    <>
      <rect
        width={MARK_SIZE}
        height={MARK_SIZE}
        rx={MARK_RADIUS}
        fill={palette.artwork}
      />
      <g fill="none" stroke={palette.cutout} strokeWidth={RING_STROKE_WIDTH}>
        {RING_RADII.map((radius) => (
          <circle key={radius} cx={center} cy={center} r={radius} />
        ))}
      </g>
      {variant === "logo" && <path fill={palette.artwork} d={WORDMARK_PATH} />}
    </>
  );
}

export type AdireLogoProps = Omit<ComponentProps<"svg">, "children" | "color"> &
  AdireLogoArtworkProps & {
    /** Accessible name; pass "" when text or a link beside it already names Adire UI. */
    label?: string;
  };

/**
 * Adire UI's logo or icon, drawn from the same path data as the files in `svg/`, so it
 * never depends on a loaded font. 24px high by default, the site header's size; set a
 * height class or attribute to change it, and the width follows.
 */
export function AdireLogo({
  variant = "logo",
  color = "dark",
  label = "Adire UI",
  height = 24,
  ...props
}: AdireLogoProps) {
  const labelProps = label
    ? { role: "img", "aria-label": label }
    : { "aria-hidden": true };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={getAdireLogoViewBox(variant)}
      height={height}
      {...labelProps}
      {...props}
    >
      <AdireLogoArtwork variant={variant} color={color} />
    </svg>
  );
}
