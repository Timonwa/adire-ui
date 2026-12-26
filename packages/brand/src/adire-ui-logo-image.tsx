import { LOGO_WIDTH, MARK_SIZE } from "./adire-ui-logo-paths";
import {
  AdireUiLogoArtwork,
  getAdireUiLogoViewBox,
  type AdireUiLogoArtworkProps,
} from "./adire-ui-logo";

export interface AdireUiLogoImageProps extends AdireUiLogoArtworkProps {
  height: number;
}

/**
 * The logo or icon at a fixed pixel size with both dimensions set, for renderers that
 * need them and read no CSS: generated social images (`ImageResponse` in Next.js, for
 * example) and server-rendered email.
 */
export function AdireUiLogoImage({
  variant = "logo",
  color = "dark",
  height,
}: AdireUiLogoImageProps) {
  const width = variant === "logo" ? (height / MARK_SIZE) * LOGO_WIDTH : height;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={getAdireUiLogoViewBox(variant)}
      width={width}
      height={height}
    >
      <AdireUiLogoArtwork variant={variant} color={color} />
    </svg>
  );
}
