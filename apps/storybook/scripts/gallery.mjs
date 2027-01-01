// Screenshots a component's stories in every mode, into one local
// page: `node scripts/gallery.mjs button`, after `pnpm build-storybook`. Name modes too to
// see only those (`button rtl`), or `all` for every component, which takes a while.
import {
  createReadStream,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PASSES, isPassName } from "../.storybook/passes.ts";
import { listStories, pickStories } from "./pick-stories.mjs";
import { showPage } from "./show-page.mjs";

/* Every way a component is seen, in the page's order, and what to look for in each. */
const MODES = {
  light: ["Light", "How it normally looks. Compare the others with this."],
  dark: ["Dark", "Text, borders, and icons are still easy to see."],
  contrast: [
    "High contrast, light",
    "Text and borders are stronger than in light, and nothing is fainter.",
  ],
  "contrast-dark": [
    "High contrast, dark",
    "Text and borders are stronger than in dark, and nothing is fainter.",
  ],
  "forced-colors": [
    "Forced colors",
    "The person's own colors replace the theme's, as in Windows contrast themes. Every button and field still has an edge, and you can tell what's selected.",
  ],
  rtl: [
    "Right to left",
    "The layout is mirrored, arrows point the other way, and nothing overlaps.",
  ],
  compact: [
    "Compact",
    "The tightest spacing. Nothing touches, overlaps, or is cut off.",
  ],
};
const MODE_NAMES = Object.keys(MODES);

const root = fileURLToPath(new URL("..", import.meta.url));
const built = join(root, "storybook-static");
const out = join(root, "storybook-gallery");

const asked = process.argv.slice(2);
const components = asked.filter((name) => !MODE_NAMES.includes(name));
if (components.length === 0) {
  console.error(
    `Name the component you changed, such as \`gallery button\`, or \`gallery all\` for every one. Add a mode to see only that one: ${MODE_NAMES.join(", ")}.`,
  );
  process.exit(1);
}
if (!existsSync(join(built, "index.json"))) {
  console.error("No Storybook build found. Run `pnpm build-storybook` first.");
  process.exit(1);
}
const askedPasses = asked.filter((name) => MODE_NAMES.includes(name));
const passes = askedPasses.length > 0 ? askedPasses : MODE_NAMES;

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
const server = createServer((request, response) => {
  const path = decodeURIComponent(
    new URL(request.url ?? "/", "http://x").pathname,
  );
  const file = join(built, path === "/" ? "index.html" : path);
  if (!file.startsWith(built) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
  });
  createReadStream(file).pipe(response);
});
await new Promise((resolve) =>
  server.listen(0, "127.0.0.1", () => resolve(undefined)),
);
const address = server.address();
const base = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}`;

const index = await (await fetch(`${base}/index.json`)).json();
/* Behavior stories are tests, with nothing to look at. */
const looks = listStories(index).filter(
  (story) => !story.tags?.includes("behavior"),
);
let stories;
try {
  stories = pickStories(looks, components);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
const browser = await chromium.launch();
const sections = [];
console.log(
  `Taking ${stories.length * passes.length} screenshots. When it's done, the page opens in your browser.`,
);
for (const name of passes) {
  if (!isPassName(name)) continue;
  const pass = PASSES[name];
  mkdirSync(join(out, name), { recursive: true });
  const context = await browser.newContext({
    ...pass.context,
    viewport: { width: 900, height: 700 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const shots = [];
  for (const story of stories) {
    const globals = `mode:${pass.mode};dir:${pass.dir};style:${pass.style}`;
    await page.goto(
      `${base}/iframe.html?id=${story.id}&viewMode=story&globals=${globals}`,
    );
    await page
      .waitForSelector("#storybook-root > *", { timeout: 10_000 })
      .catch(() => {});
    await page.waitForTimeout(150);
    const file = `${story.id}.png`;
    /* Cut off the empty space below; an open dialog covers the page, so it keeps its full height. */
    const height = await page.evaluate(() => {
      const bottoms = [...document.body.querySelectorAll("*")]
        .filter((element) => element.checkVisibility())
        .map((element) => element.getBoundingClientRect().bottom);
      return Math.ceil(
        Math.min(
          document.documentElement.scrollHeight,
          Math.max(0, ...bottoms) + 24,
        ),
      );
    });
    await page.screenshot({
      path: join(out, name, file),
      fullPage: true,
      clip: { x: 0, y: 0, width: 900, height },
    });
    shots.push(
      `<figure><img loading="lazy" src="${name}/${file}" alt=""><figcaption>${story.title} / ${story.name}</figcaption></figure>`,
    );
  }
  await context.close();
  sections.push(
    `<h2 id="${name}">${MODES[name][0]}</h2><p>${MODES[name][1]}</p><div class="grid">${shots.join("")}</div>`,
  );
  console.log(`${MODES[name][0]}: done`);
}
await browser.close();
server.close();

writeFileSync(
  join(out, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Adire UI story gallery</title>
<style>body{font:14px system-ui;margin:24px}nav a{margin-inline-end:12px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px;align-items:start}figure{margin:0;border:1px solid #ccc;padding:8px}img{width:100%}figcaption{margin-top:6px}</style>
<h1>Adire UI story gallery</h1><nav>${passes.map((name) => `<a href="#${name}">${MODES[name][0]}</a>`).join("")}</nav>${sections.join("")}`,
);
showPage(join(out, "index.html"), "The gallery is ready:");
