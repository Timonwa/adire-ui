// Drives a real screen reader through a component's stories and saves what it says:
// `node scripts/screen-reader.mjs voiceover button` on a Mac, or `nvda` on Windows. Name
// `all` for every component, as the screen-readers workflow does. Run `pnpm build-storybook`
// first, and once per machine `npx @guidepup/setup`, which lets this terminal control the
// screen reader. The screen reader speaks and takes the keyboard while it runs.
import {
  createReadStream,
  existsSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { nvda, voiceOver } from "@guidepup/guidepup";
import { chromium, webkit } from "playwright";
import { listStories, pickStories } from "./pick-stories.mjs";

const READERS = {
  voiceover: { reader: voiceOver, browser: webkit },
  nvda: { reader: nvda, browser: chromium },
};
/* How far to read into each story: enough for a component and its parts. */
const STEPS = 12;

const [name, ...components] = process.argv.slice(2);
const setup = READERS[name ?? ""];
if (!setup) {
  console.error(`Name a screen reader: ${Object.keys(READERS).join(" or ")}.`);
  process.exit(1);
}
if (components.length === 0) {
  console.error(
    `Name the component you changed, such as \`screen-reader ${name} button\`, or \`all\` for every one.`,
  );
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const built = join(root, "storybook-static");
const out = join(root, "storybook-screen-reader");
if (!existsSync(join(built, "index.json"))) {
  console.error("No Storybook build found. Run `pnpm build-storybook` first.");
  process.exit(1);
}

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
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
let stories;
try {
  stories = pickStories(listStories(index), components);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

/* Headed: a screen reader reads the window in front, not a headless page. */
const browser = await setup.browser.launch({ headless: false });
const page = await browser.newPage();
const { reader } = setup;
await reader.start({ capture: "initial" });

const results = [];
try {
  for (const story of stories) {
    await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story`);
    await page
      .waitForSelector("#storybook-root > *", { timeout: 10_000 })
      .catch(() => {});
    await page.bringToFront();
    await reader.clearSpokenPhraseLog();
    for (let step = 0; step < STEPS; step += 1) await reader.next();
    results.push({
      id: story.id,
      title: `${story.title} / ${story.name}`,
      spoken: await reader.spokenPhraseLog(),
    });
    console.log(`${story.title} / ${story.name}`);
  }
} finally {
  await reader.stop();
  await browser.close();
  server.close();
}

mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, `${name}.json`),
  `${JSON.stringify(results, null, 2)}\n`,
);
writeFileSync(
  join(out, `${name}.md`),
  `# What ${name} says, story by story\n\n${results
    .map(
      (result) =>
        `## ${result.title}\n\n${result.spoken.map((line) => `- ${line}`).join("\n")}\n`,
    )
    .join("\n")}`,
);
console.log(
  `\nDone. Open this link to read what it said:\n${pathToFileURL(join(out, `${name}.md`))}`,
);
