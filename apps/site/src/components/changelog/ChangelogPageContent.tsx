import { notFound } from "next/navigation";
import { getRootPageSource } from "@/lib/server";
import { ROUTES } from "@/lib/config";
import { DocsPageView } from "@/components/docs/DocsPageView";

/** The changelog, from content/pages/changelog.mdx, in the docs frame. */
export function ChangelogPageContent() {
  const source = getRootPageSource("changelog");
  if (!source) notFound();
  return <DocsPageView source={source} href={ROUTES.site.changelog} />;
}
