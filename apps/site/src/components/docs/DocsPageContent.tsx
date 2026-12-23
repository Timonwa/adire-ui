import { notFound } from "next/navigation";
import { getDocsPageSource, toDocsHref } from "@/lib/server";
import { DocsPageView } from "./DocsPageView";

/** A page under /docs, from its MDX file under content/docs. */
export function DocsPageContent({ slug }: { slug: string }) {
  const source = getDocsPageSource(slug);
  if (!source) notFound();
  return <DocsPageView source={source} href={toDocsHref(slug)} />;
}
