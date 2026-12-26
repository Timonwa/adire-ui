import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import {
  ADIRE_UI_LOGO_PALETTES,
  AdireUiLogo,
  type AdireUiLogoColor,
} from "@adire-ui/brand";
import iconSvg from "@adire-ui/brand/svg/icon.svg?url";
import iconLightSvg from "@adire-ui/brand/svg/icon-light.svg?url";
import logoSvg from "@adire-ui/brand/svg/logo.svg?url";
import logoLightSvg from "@adire-ui/brand/svg/logo-light.svg?url";
import appleIconPng from "@adire-ui/brand/rasters/apple-icon.png?url";
import bannerXPng from "@adire-ui/brand/rasters/banner-x.png?url";
import bannerXLightPng from "@adire-ui/brand/rasters/banner-x-light.png?url";
import faviconIco from "@adire-ui/brand/rasters/favicon.ico?url";
import icon512Png from "@adire-ui/brand/rasters/icon-512.png?url";
import iconLight512Png from "@adire-ui/brand/rasters/icon-light-512.png?url";
import iconPng from "@adire-ui/brand/rasters/icon.png?url";
import logoPng from "@adire-ui/brand/rasters/logo.png?url";
import logoLightPng from "@adire-ui/brand/rasters/logo-light.png?url";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Foundations/Brand/Usage",
  parameters: { layout: "fullscreen" },
  // Light roles live on :root only, so the page stays light and dark panels scope their own.
  globals: { mode: "light" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* High contrast follows the OS's "increase contrast" setting. It strengthens text and
   borders but never the surfaces, so the logo sits on the same background in it. */
const MODES = [
  { name: "Light", color: "dark" },
  { name: "Dark", color: "light", mode: "dark" },
  { name: "High contrast, light", color: "dark" },
  { name: "High contrast, dark", color: "light", mode: "dark" },
] as const;

const ICON_HEIGHTS = [16, 24, 32, 48] as const;

/* The files carry fixed colors, so their previews sit on the color each was drawn for. */
const backdrop = (color: AdireUiLogoColor): CSSProperties => ({
  background: ADIRE_UI_LOGO_PALETTES[color].cutout,
});

const BRAND_FILES = [
  {
    name: "logo",
    use: "The logo on light backgrounds",
    color: "dark",
    svg: logoSvg,
    png: logoPng,
    preview: "h-8",
  },
  {
    name: "logo-light",
    use: "The logo on dark backgrounds",
    color: "light",
    svg: logoLightSvg,
    png: logoLightPng,
    preview: "h-8",
  },
  {
    name: "icon",
    use: "The icon on light backgrounds; the PNG is 512px for avatars",
    color: "dark",
    svg: iconSvg,
    png: icon512Png,
    pngName: "icon-512.png",
    preview: "size-12",
  },
  {
    name: "icon-light",
    use: "The icon on dark backgrounds; the PNG is 512px for avatars",
    color: "light",
    svg: iconLightSvg,
    png: iconLight512Png,
    pngName: "icon-light-512.png",
    preview: "size-12",
  },
] as const;

const RASTER_FILES = [
  [
    "favicon.ico",
    faviconIco,
    "Browser tabs and search results, 16, 32 and 48px",
  ],
  ["icon.png", iconPng, "The linked 192px icon search engines prefer"],
  ["apple-icon.png", appleIconPng, "iOS home-screen bookmarks, 180px"],
  [
    "banner-x.png",
    bannerXPng,
    "X header, 1500 by 500, on the light background",
  ],
  [
    "banner-x-light.png",
    bannerXLightPng,
    "X header, 1500 by 500, on the dark background",
  ],
] as const;

const DOWNLOAD_LINK =
  "text-sm font-medium text-link underline underline-offset-4 hover:text-link-hover";

/** The logo and icon on each mode's background, with the artwork color that mode takes. */
export const OnEachMode: Story = {
  render: () => (
    <Page>
      <Section
        title="On each mode"
        description="The logo's colors are fixed, so each mode takes the file drawn for its background: dark artwork on light, light artwork on dark. High contrast strengthens text and borders but not the page, so it takes the same file as the mode under it."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {MODES.map((panel) => (
            <figure key={panel.name} className="flex flex-col gap-2">
              <div
                data-mode={"mode" in panel ? panel.mode : undefined}
                className="flex flex-col items-start gap-5 rounded-lg border border-border bg-bg p-6"
              >
                <AdireUiLogo color={panel.color} height={32} />
                <div className="flex items-end gap-4">
                  {ICON_HEIGHTS.map((height) => (
                    <AdireUiLogo
                      key={height}
                      variant="icon"
                      color={panel.color}
                      height={height}
                      label=""
                    />
                  ))}
                </div>
              </div>
              <figcaption className="text-sm">
                <span className="font-medium text-heading">{panel.name}</span>
                <span className="block text-muted">
                  {panel.color === "dark" ? "logo.svg" : "logo-light.svg"}, the
                  icon at {ICON_HEIGHTS.join(", ")}px
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/** Every brand file as SVG and PNG, and the icon files rendered from them. */
export const Downloads: Story = {
  render: () => (
    <Page>
      <Section
        title="Logo and icon files"
        description="The SVG is the source of every file; use it wherever SVG works. Use the PNG where it doesn't: email, which drops SVG, and social profiles. Every PNG is opaque, on the color its artwork was drawn for."
      >
        <ul className="grid gap-6 sm:grid-cols-2">
          {BRAND_FILES.map((file) => {
            const pngName =
              "pngName" in file ? file.pngName : `${file.name}.png`;
            return (
              <li key={file.name} className="flex flex-col gap-2">
                <div
                  className="flex h-28 items-center justify-center rounded-lg border border-border"
                  style={backdrop(file.color)}
                >
                  <img
                    src={file.svg}
                    alt={`Adire UI ${file.name.replace("-", ", ")}`}
                    className={`${file.preview} w-auto`}
                  />
                </div>
                <p className="text-sm font-medium text-heading">{file.name}</p>
                <p className="text-sm text-muted">{file.use}</p>
                <p className="flex gap-4">
                  <a
                    href={file.svg}
                    download={`${file.name}.svg`}
                    className={DOWNLOAD_LINK}
                  >
                    Download {file.name}.svg
                  </a>
                  <a
                    href={file.png}
                    download={pngName}
                    className={DOWNLOAD_LINK}
                  >
                    Download {pngName}
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section
        title="Icon and social files"
        description="Rendered from icon.svg and the logos by pnpm --filter @adire-ui/brand generate. The icon's own tile color fills each square, since every platform masks it to its own shape."
      >
        <ul className="flex flex-col divide-y divide-border">
          {RASTER_FILES.map(([name, url, use]) => (
            <li
              key={name}
              className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-3"
            >
              <img
                src={url}
                alt=""
                className="h-10 w-auto max-w-16 rounded-sm"
              />
              <span className="text-sm">
                <span className="block font-medium text-heading">{name}</span>
                <span className="text-muted">{use}</span>
              </span>
              <a href={url} download={name} className={DOWNLOAD_LINK}>
                Download {name}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Each download names its file, so a list of links read out of context still says which is which. */
export const DownloadsNameTheirFiles: Story = {
  ...Downloads,
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Download logo-light.png" });
    await expect(link).toHaveAttribute("download", "logo-light.png");
    await expect(canvas.queryByRole("link", { name: "Download" })).toBeNull();
  },
};
