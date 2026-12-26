// Serves the built registry (r/) on this machine, so `adire-ui` can install from it before
// the registry is public: ADIRE_UI_REGISTRY=http://127.0.0.1:8765/r npx adire-ui init
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../r", import.meta.url));
const PORT = Number(process.env.PORT ?? 8765);

createServer((request, response) => {
  const path = decodeURIComponent(
    new URL(request.url ?? "/", "http://x").pathname,
  );
  /* Only files under r/, served at /r/…, so nothing else in the repo is reachable. */
  const relative = path.startsWith("/r/") ? normalize(path.slice(3)) : null;
  const file = relative === null ? null : join(ROOT, relative);
  if (
    !file ||
    !file.startsWith(ROOT + sep) ||
    !existsSync(file) ||
    !statSync(file).isFile()
  ) {
    response.writeHead(404).end("Not found");
    console.info(`404 ${path}`);
    return;
  }
  response.writeHead(200, {
    "content-type": "application/json; charset=utf-8",
  });
  createReadStream(file).pipe(response);
  console.info(`200 ${path}`);
}).listen(PORT, "127.0.0.1", () => {
  console.info(
    `Registry at http://127.0.0.1:${PORT}/r — point adire-ui at it with:`,
  );
  console.info(
    `  ADIRE_UI_REGISTRY=http://127.0.0.1:${PORT}/r npx adire-ui init`,
  );
});
