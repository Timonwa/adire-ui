import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HOME_DEMOS } from "@/components/demo/home/home-demos";

export const dynamicParams = false;

/* Frames inside the landing page, not pages to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(HOME_DEMOS).map((name) => ({ name }));
}

export default async function DemoPreviewPage({
  params,
}: PageProps<"/preview/demo/[name]">) {
  const Demo = HOME_DEMOS[(await params).name];
  if (!Demo) notFound();
  return <Demo />;
}
