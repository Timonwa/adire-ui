import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ThemePreview,
  listThemePreviewNames,
} from "@/components/demo/themes/ThemePreview";

export const dynamicParams = false;

/* Frames inside the Themes page, not pages to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return listThemePreviewNames().map((name) => ({ name }));
}

export default async function ThemePreviewPage({
  params,
}: PageProps<"/preview/theme/[name]">) {
  const { name } = await params;
  if (!listThemePreviewNames().includes(name)) notFound();
  return <ThemePreview name={name} />;
}
