// Serves the static export in out/ the way a static host does, so search (built by
// Pagefind into out/pagefind/) can be tried locally. Not used in production.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../out", import.meta.url));
const PORT = Number(process.env.PORT ?? 3001);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

function resolve(url) {
  const path = normalize(decodeURIComponent(new URL(url, "http://x").pathname));
  for (const candidate of [path, join(path, "index.html")]) {
    const file = join(ROOT, candidate);
    if (!file.startsWith(ROOT)) return null;
    try {
      if (statSync(file).isFile()) return file;
    } catch {
      /* Try the next form. */
    }
  }
  return null;
}

createServer((request, response) => {
  const file = resolve(request.url ?? "/");
  const status = file ? 200 : 404;
  const body = file ?? join(ROOT, "404.html");
  response.writeHead(status, {
    "Content-Type": TYPES[extname(body)] ?? "application/octet-stream",
  });
  createReadStream(body).pipe(response);
}).listen(PORT, () => {
  console.log(`The built site is at http://localhost:${PORT}`);
});
