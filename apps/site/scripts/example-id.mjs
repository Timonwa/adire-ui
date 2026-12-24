// A ```tsx preview block's id: its code's hash. The example build names the block's file with it
// and the MDX compiler names the page's frame with it, so the two always point at the same file.
import { createHash } from "node:crypto";

export const exampleId = (code) =>
  createHash("sha1").update(code).digest("hex").slice(0, 12);
