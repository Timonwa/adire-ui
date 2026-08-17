// shadcn build does not prune removed items, so stale JSON would keep being
// served. Clear the output directory before each build.
import { rmSync } from "node:fs";

rmSync(new URL("../r", import.meta.url), { recursive: true, force: true });
