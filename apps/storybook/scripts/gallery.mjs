// Screenshots every story in the passes a person has to look at (forced colors, right to
// left, dark, increased contrast, Compact) into one local page: storybook-gallery/index.html.
// Run `pnpm build-storybook` first; `node scripts/gallery.mjs rtl` limits it to some passes.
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

const LOOKED_AT = [
  "forced-colors",
  "rtl",
  "dark",
  "contrast",
  "contrast-dark",
  "compact",
];

const root = fileURLToPath(new URL("..", import.meta.url));
const built = join(root, "storybook-static");
const out = join(root, "storybook-gallery");

const asked = process.argv.slice(2);
const wrong = asked.filter((name) => !LOOKED_AT.includes(name));
if (wrong.length > 0) {
  console.error(
    `Not a gallery pass: ${wrong.join(", ")}. Use: ${LOOKED_AT.join(", ")}.`,
  );
  process.exit(1);
}
if (!existsSync(join(built, "index.json"))) {
  console.error("No Storybook build found. Run `pnpm build-storybook` first.");
  process.exit(1);
}
const passes = asked.length > 0 ? asked : LOOKED_AT;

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
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === "story" && !entry.title.startsWith("Foundations"),
);

rmSync(out, { recursive: true, force: true });
const browser = await chromium.launch();
const sections = [];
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
    await page.screenshot({ path: join(out, name, file), fullPage: true });
    shots.push(
      `<figure><img loading="lazy" src="${name}/${file}" alt=""><figcaption>${story.title} / ${story.name}</figcaption></figure>`,
    );
  }
  await context.close();
  sections.push(
    `<h2 id="${name}">${name}</h2><div class="grid">${shots.join("")}</div>`,
  );
  console.log(`${name}: ${shots.length} stories`);
}
await browser.close();
server.close();

writeFileSync(
  join(out, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Adire UI story gallery</title>
<style>body{font:14px system-ui;margin:24px}nav a{margin-inline-end:12px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}figure{margin:0;border:1px solid #ccc;padding:8px}img{width:100%}figcaption{margin-top:6px}</style>
<h1>Adire UI story gallery</h1><nav>${passes.map((name) => `<a href="#${name}">${name}</a>`).join("")}</nav>${sections.join("")}`,
);
console.log(`Open ${join(out, "index.html")}`);
