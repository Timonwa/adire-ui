import type { Metadata } from "next";
import { listReleasedComponents, listStories } from "@/lib/server";
import { PreviewPageContent } from "@/components/preview/PreviewPageContent";

export const dynamicParams = false;

/* Previews are frames inside the docs, not pages to land on from search. */
export const metadata: Metadata = { robots: { index: false } };

/** A frame for every story in the latest release, so any page can show any one of them. */
export function generateStaticParams() {
  return listReleasedComponents().flatMap((entry) =>
    listStories(entry).map((story) => ({
      tier: entry.tier,
      name: entry.name,
      story: story.id,
    })),
  );
}

export default async function PreviewPage({
  params,
}: PageProps<"/preview/[tier]/[name]/[story]">) {
  return <PreviewPageContent {...await params} />;
}
