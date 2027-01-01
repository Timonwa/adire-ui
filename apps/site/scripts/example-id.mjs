// A ```tsx preview block's id: its code's hash. The example build names the block's file with it
// and the MDX compiler names the page's frame with it, so the two always point at the same file.
import { createHash } from "node:crypto";

export const exampleId = (code) =>
  createHash("sha1").update(code).digest("hex").slice(0, 12);

/* The one test for a preview block, shared by the example build and the MDX compiler. */
export const isPreviewFence = (node) =>
  node.type === "code" &&
  node.lang === "tsx" &&
  /\bpreview\b/.test(node.meta ?? "");
