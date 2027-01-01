import type { Metadata } from "next";
import { getDocsPageSource, listDocsSlugs } from "@/lib/server";
import { DocsPageContent } from "@/components/docs/DocsPageContent";
import { toShareImageName } from "@/components/share/docs-share-image";
import { pageMetadata } from "@/components/share/share-metadata";

export const dynamicParams = false;

/** One page per MDX file under content/docs, components included. */
export function generateStaticParams() {
  return listDocsSlugs().map((slug) => ({ slug: slug ? slug.split("/") : [] }));
}

async function readSlug(params: PageProps<"/docs/[[...slug]]">["params"]) {
  const { slug = [] } = await params;
  return slug.join("/");
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[[...slug]]">): Promise<Metadata> {
  const source = getDocsPageSource(await readSlug(params));
  if (!source) return {};
  return {
    title: source.title,
    description: source.summary,
    ...pageMetadata({
      path: source.slug ? `/docs/${source.slug}/` : "/docs/",
      image: `docs/${toShareImageName(source.slug)}`,
      imageAlt: "Adire UI docs",
      markdown: `/markdown/${source.slug || "index"}.md`,
    }),
    ...(source.unlisted ? { robots: { index: false } } : {}),
  };
}

export default async function DocsRoute({
  params,
}: PageProps<"/docs/[[...slug]]">) {
  return <DocsPageContent slug={await readSlug(params)} />;
}
