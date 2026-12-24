import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HOME_DEMOS } from "@/components/demo/home/home-demos";

export const dynamicParams = false;

/* Frames inside the landing page, not pages to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(HOME_DEMOS).map((name) => ({ name }));
}

/** A landing page demo that needs a page of its own, such as one that opens an overlay. */
export default async function DemoPage({
  params,
}: PageProps<"/preview/demo/[name]">) {
  const { name } = await params;
  const Demo = HOME_DEMOS[name];
  if (!Demo) notFound();
  return <Demo />;
}
