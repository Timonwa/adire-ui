import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/* The lilac ramp, written out: the image is drawn at build, outside the page's CSS. */
const BG = "#302333";
const RING = "#c6a0ce";
const TEXT = "#faf7fb";

const LOGO = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/brand/logo-light.svg"),
).toString("base64")}`;

/* The logo's two rings, scaled up: radii 8 and 4.25 with a 1.8 stroke on its 30-unit mark
   (RING_RADII and RING_STROKE_WIDTH in @adire-ui/brand). A quarter of the outer ring runs off the right edge. */
const SCALE = 42;
const STROKE = 1.8 * SCALE;
const RINGS = [8, 4.25].map((radius) => radius * SCALE + STROKE / 2);
const CENTER_X = SHARE_IMAGE_SIZE.width - RINGS[0]! * 0.5;
const CENTER_Y = SHARE_IMAGE_SIZE.height / 2;

/**
 * A share image: the brand, a badge naming the kind of page and a short label the page's
 * title can't say. Platforms show the title and description beside the image, so it never repeats them.
 */
export function shareImage({
  badge,
  label,
}: {
  badge?: string;
  label: string;
}) {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "0 80px",
        background: BG,
        overflow: "hidden",
      }}
    >
      {RINGS.map((outer) => (
        <div
          key={outer}
          style={{
            position: "absolute",
            left: CENTER_X - outer,
            top: CENTER_Y - outer,
            width: outer * 2,
            height: outer * 2,
            borderRadius: "50%",
            border: `${STROKE}px solid ${RING}`,
            opacity: 0.3,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 80,
          width: 211,
          height: 60,
          backgroundImage: `url(${LOGO})`,
          backgroundSize: "211px 60px",
        }}
      />
      {badge && (
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            marginBottom: 28,
            padding: "10px 24px",
            border: `2px solid ${RING}`,
            borderRadius: 999,
            color: RING,
            fontSize: 30,
          }}
        >
          {badge}
        </div>
      )}
      <div
        style={{
          display: "flex",
          color: TEXT,
          fontSize: 96,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: -3,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>,
    SHARE_IMAGE_SIZE,
  );
}
