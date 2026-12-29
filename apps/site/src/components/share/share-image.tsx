import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/* The lilac theme's light colors, written out: the image is drawn at build, outside the page's CSS. */
const BG = "#f6f3f7";
const HEADING = "#0d0611";
const MUTED = "#493950";
const ACCENT = "#7c5b83";
const BORDER = "#d9d1dd";

const LOGO = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/brand/logo.svg"),
).toString("base64")}`;

/** A page's share image: the section above its title, on Adire UI's colors with the logo. */
export function shareImage({
  eyebrow,
  title,
}: {
  eyebrow?: string;
  title: string;
}) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 72,
        background: BG,
        borderBottom: `16px solid ${ACCENT}`,
      }}
    >
      <div
        style={{
          width: 211,
          height: 60,
          backgroundImage: `url(${LOGO})`,
          backgroundSize: "211px 60px",
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {eyebrow && (
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 20px",
              border: `2px solid ${BORDER}`,
              borderRadius: 999,
              color: MUTED,
              fontSize: 28,
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            color: HEADING,
            fontSize: title.length > 40 ? 64 : 80,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
      </div>
    </div>,
    SHARE_IMAGE_SIZE,
  );
}
