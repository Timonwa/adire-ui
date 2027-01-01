// Renders every brand file from the four authored SVGs in svg/, so a logo change is
// one SVG edit and a re-run: `pnpm --filter @adire-ui/brand generate`. Writes the path
// data the AdireUiLogo component draws (src/adire-ui-logo-paths.ts) and every raster in
// rasters/. Commit what it writes.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const read = async (name) => readFile(root(`svg/${name}.svg`), "utf8");

/* The first <element> (with that id, if given) and one of its attributes. */
const attribute = (svg, element, name, id) => {
  const tag = [...svg.matchAll(new RegExp(`<${element}\\s[^>]*>`, "g"))]
    .map((match) => match[0])
    .find((candidate) => !id || candidate.includes(` id="${id}"`));
  const value = tag?.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1];
  if (value === undefined)
    throw new Error(`No ${name} on <${element}${id ? `#${id}` : ""}>`);
  return value;
};

const byId = (svg, element, id, name) => attribute(svg, element, name, id);

function parse(svg) {
  return {
    viewBox: attribute(svg, "svg", "viewBox"),
    tileRadius: Number(byId(svg, "rect", "tile", "rx")),
    tileSize: Number(byId(svg, "rect", "tile", "width")),
    artwork: byId(svg, "rect", "tile", "fill"),
    cutout: byId(svg, "g", "rings", "stroke"),
    ringStroke: Number(byId(svg, "g", "rings", "stroke-width")),
    ringRadii: [...svg.matchAll(/<circle[^>]*\sr="([^"]+)"/g)].map((match) =>
      Number(match[1]),
    ),
    wordmark: svg.includes('id="wordmark"')
      ? {
          path: byId(svg, "path", "wordmark", "d"),
          fill: byId(svg, "path", "wordmark", "fill"),
        }
      : undefined,
  };
}

const svgs = {
  logo: await read("logo"),
  "logo-light": await read("logo-light"),
  icon: await read("icon"),
  "icon-light": await read("icon-light"),
};
const parsed = Object.fromEntries(
  Object.entries(svgs).map(([name, svg]) => [name, parse(svg)]),
);

// One mark, one geometry: the lockups and the icons must draw the same tile and rings.
const geometry = ({ tileRadius, tileSize, ringStroke, ringRadii }) =>
  JSON.stringify({ tileRadius, tileSize, ringStroke, ringRadii });
for (const [name, svg] of Object.entries(parsed)) {
  if (geometry(svg) !== geometry(parsed.logo))
    throw new Error(`${name}.svg draws a different mark from logo.svg`);
}
if (parsed["logo-light"].wordmark?.path !== parsed.logo.wordmark?.path)
  throw new Error("logo-light.svg spells the name differently from logo.svg");
for (const color of ["dark", "light"]) {
  const suffix = color === "dark" ? "" : "-light";
  const logo = parsed[`logo${suffix}`];
  const icon = parsed[`icon${suffix}`];
  if (logo.artwork !== icon.artwork || logo.cutout !== icon.cutout)
    throw new Error(
      `logo${suffix}.svg and icon${suffix}.svg use different colors`,
    );
}

const { logo } = parsed;
await writeFile(
  root("src/adire-ui-logo-paths.ts"),
  `/* Written by scripts/generate-brand-assets.mjs from svg/: edit the SVGs and re-run it,
   never these values. */
export const MARK_SIZE = ${logo.tileSize};
export const MARK_RADIUS = ${logo.tileRadius};
export const RING_RADII = [${logo.ringRadii.join(", ")}] as const;
export const RING_STROKE_WIDTH = ${logo.ringStroke};
export const LOGO_VIEWBOX = "${logo.viewBox}";
export const LOGO_WIDTH = ${logo.viewBox.split(" ")[2]};
export const WORDMARK_PATH =
  "${logo.wordmark.path}";

/* Keyed by the artwork's color, as the files are: dark artwork for light backgrounds.
   The artwork is the tile, and the cutout is the rings and the plain color behind the lockup in its PNGs and banners. */
export const ADIRE_UI_LOGO_PALETTES = {
  dark: { artwork: "${parsed.logo.artwork}", cutout: "${parsed.logo.cutout}", name: "${parsed.logo.wordmark.fill}" },
  light: { artwork: "${parsed["logo-light"].artwork}", cutout: "${parsed["logo-light"].cutout}", name: "${parsed["logo-light"].wordmark.fill}" },
} as const;
`,
);

/* Renders an SVG at an exact pixel size by rewriting its own width and height, so
   librsvg draws at the target size rather than scaling a larger raster down. */
function render(svg, width, height) {
  const sized = svg
    .replace(/(<svg[^>]*?)\swidth="[^"]+"/, `$1 width="${width}"`)
    .replace(/(<svg[^>]*?)\sheight="[^"]+"/, `$1 height="${height}"`);
  return sharp(Buffer.from(sized)).png().toBuffer();
}

/* Every raster is opaque: platforms choose their own backgrounds, and iOS turns
   transparent corners black. */
async function onPlate({ width, height, plate, layers }) {
  const composed = await sharp({
    create: { width, height, channels: 4, background: plate },
  })
    .composite(layers)
    .png()
    .toBuffer();
  // A second pass, since sharp composites after it flattens within one pipeline.
  return sharp(composed)
    .flatten({ background: plate })
    .removeAlpha()
    .png()
    .toBuffer();
}

/* The icon's plate is its own tile color, so the rounded tile becomes a full square:
   every icon slot masks to its own shape (iOS, Android, Google's circle), and a
   pre-rounded tile would show a second corner inside theirs. */
async function iconRaster(size, name = "icon") {
  return onPlate({
    width: size,
    height: size,
    plate: parsed[name].artwork,
    layers: [{ input: await render(svgs[name], size, size), left: 0, top: 0 }],
  });
}

/* A lockup on its cutout color, the theme's on-accent, with clear space on every side. Clear space is the
   inner ring's outer diameter, the mark's smallest whole element. */
const CLEAR_SPACE = 2 * (Math.min(...logo.ringRadii) + logo.ringStroke / 2);
async function logoRaster(name, markHeight) {
  const scale = markHeight / logo.tileSize;
  const lockupWidth = Math.round(Number(logo.viewBox.split(" ")[2]) * scale);
  const margin = Math.round(CLEAR_SPACE * scale);
  return onPlate({
    width: lockupWidth + 2 * margin,
    height: markHeight + 2 * margin,
    plate: parsed[name].cutout,
    layers: [
      {
        input: await render(svgs[name], lockupWidth, markHeight),
        left: margin,
        top: margin,
      },
    ],
  });
}

/* X's 1500×500 header, which crops the top and bottom on phones and puts the avatar
   over the lower left: the lockup sits centered at 40% of the width. */
async function bannerRaster(name) {
  const [width, height] = [1500, 500];
  const lockupWidth = Math.round(width * 0.4);
  const lockupHeight = Math.round(
    (lockupWidth / Number(logo.viewBox.split(" ")[2])) * logo.tileSize,
  );
  return onPlate({
    width,
    height,
    plate: parsed[name].cutout,
    layers: [
      {
        input: await render(svgs[name], lockupWidth, lockupHeight),
        left: Math.round((width - lockupWidth) / 2),
        top: Math.round((height - lockupHeight) / 2),
      },
    ],
  });
}

/* An ICO holding PNGs: a 6-byte header, a 16-byte entry per image, then the images.
   sharp writes no ICO, and every current browser reads PNG inside one. */
function packIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, buffer }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(24, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += buffer.length;
    return entry;
  });
  return Buffer.concat([
    header,
    ...entries,
    ...images.map(({ buffer }) => buffer),
  ]);
}

const outputs = {
  // Search engines read only raster favicons; the tab can use icon.svg.
  "favicon.ico": packIco(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        buffer: await iconRaster(size),
      })),
    ),
  ),
  // A linked raster above 48px, as search engines prefer.
  "icon.png": await iconRaster(192),
  "icon-light.png": await iconRaster(192, "icon-light"),
  // Avatars, social profiles and structured data's Organization logo.
  "icon-512.png": await iconRaster(512),
  "icon-light-512.png": await iconRaster(512, "icon-light"),
  // iOS home-screen bookmarks: opaque, unrounded, iOS applies its own mask.
  "apple-icon.png": await iconRaster(180),
  // Email drops SVG, so the lockups ship as PNG too, at 3× a 32px mark.
  "logo.png": await logoRaster("logo", 96),
  "logo-light.png": await logoRaster("logo-light", 96),
  "banner-x.png": await bannerRaster("logo"),
  "banner-x-light.png": await bannerRaster("logo-light"),
};

for (const [name, buffer] of Object.entries(outputs)) {
  await writeFile(root(`rasters/${name}`), buffer);
  console.log(`rasters/${name}`);
}

/* The site serves its own copies, so nothing it ships reads from this package at run time.
   Next.js reads icon.svg and apple-icon.png from app/ by name; favicon.ico and the logos are
   plain files in public/. */
const SITE = "../../apps/site";
const siteCopies = {
  "src/app/icon.svg": svgs.icon,
  "src/app/apple-icon.png": outputs["apple-icon.png"],
  "public/favicon.ico": outputs["favicon.ico"],
  "public/brand/logo.svg": svgs.logo,
  "public/brand/logo-light.svg": svgs["logo-light"],
};
await mkdir(root(`${SITE}/public/brand`), { recursive: true });
for (const [path, content] of Object.entries(siteCopies)) {
  await writeFile(root(`${SITE}/${path}`), content);
  console.log(`apps/site/${path}`);
}
console.log("src/adire-ui-logo-paths.ts");
