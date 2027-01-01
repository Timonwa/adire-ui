import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SHARE_IMAGE_SIZE } from "./share-metadata";

/* The lilac ramp, written out: the image is drawn at build, outside the page's CSS. */
const BG = "#302333";
const RING = "#c6a0ce";
const TEXT = "#faf7fb";

const LOGO = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/brand/logo-light.svg"),
).toString("base64")}`;

/* The renderer's built-in Geist has no bold, so both weights are read from files. */
const readFont = (name: string) =>
  readFileSync(join(process.cwd(), "src/components/share/fonts", name));
const FONTS = [
  { name: "Geist", data: readFont("geist-regular.ttf"), weight: 400 as const },
  { name: "Geist", data: readFont("geist-bold.ttf"), weight: 700 as const },
];

/* A title longer than this is set smaller, so it stays on two or three lines. */
const LONG_TITLE = 30;

/* The logo's two rings, scaled up: radii 8 and 4.25 with a 1.8 stroke on its 30-unit mark
   (RING_RADII and RING_STROKE_WIDTH in @adire-ui/brand). A quarter of the outer ring runs off the right edge. */
const SCALE = 42;
const STROKE = 1.8 * SCALE;
const RINGS = [8, 4.25].map((radius) => radius * SCALE + STROKE / 2);
const CENTER_X = SHARE_IMAGE_SIZE.width - RINGS[0]! * 0.5;
const CENTER_Y = SHARE_IMAGE_SIZE.height / 2;

/**
 * A share image: the brand, the page's title, and a badge naming where the page belongs. The title is
 * in the image because some platforms show little else of the page.
 */
export function shareImage({ badge, title }: { badge: string; title: string }) {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "60px 80px 0",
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
      <div
        style={{
          display: "flex",
          color: TEXT,
          maxWidth: 900,
          fontSize: title.length > LONG_TITLE ? 72 : 96,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: -3,
          textWrap: "balance",
        }}
      >
        {title}
      </div>
    </div>,
    { ...SHARE_IMAGE_SIZE, fonts: FONTS },
  );
}
