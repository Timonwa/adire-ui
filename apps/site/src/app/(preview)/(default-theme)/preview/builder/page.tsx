import type { Metadata } from "next";
import { BuilderFrame } from "@/components/demo/builder/BuilderFrame";

/* A frame inside the theme builder, not a page to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

export default function BuilderPreviewPage() {
  return <BuilderFrame />;
}
