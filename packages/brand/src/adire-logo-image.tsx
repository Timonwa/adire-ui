import { LOGO_WIDTH, MARK_SIZE } from "./adire-logo-paths";
import {
  AdireLogoArtwork,
  getAdireLogoViewBox,
  type AdireLogoArtworkProps,
} from "./adire-logo";

export interface AdireLogoImageProps extends AdireLogoArtworkProps {
  height: number;
}

/**
 * The logo or icon at a fixed pixel size with both dimensions set, for renderers that
 * need them and read no CSS: generated social images (`ImageResponse` in Next.js, for
 * example) and server-rendered email.
 */
export function AdireLogoImage({
  variant = "logo",
  color = "dark",
  height,
}: AdireLogoImageProps) {
  const width = variant === "logo" ? (height / MARK_SIZE) * LOGO_WIDTH : height;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={getAdireLogoViewBox(variant)}
      width={width}
      height={height}
    >
      <AdireLogoArtwork variant={variant} color={color} />
    </svg>
  );
}
