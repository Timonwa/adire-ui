import { getDocsPageSource, listDocsSlugs } from "@/lib/server";
import { getSidebarTitle } from "@/lib/utils";
import { shareImage } from "@/components/share/share-image";
import {
  toShareImageName,
  fromShareImageName,
} from "@/components/share/docs-share-image";

export const dynamic = "force-static";
export const dynamicParams = false;

/* Next.js allows no share-image file inside the docs' catch-all route, so each page's
   image is written here, one flat file per page. */
export function generateStaticParams() {
  return listDocsSlugs().map((slug) => ({ image: toShareImageName(slug) }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/docs/[image]">,
) {
  const slug = fromShareImageName((await params).image);
  return shareImage({
    eyebrow: getSidebarTitle(slug ? `/docs/${slug}` : "/docs"),
    title: getDocsPageSource(slug)?.title ?? "Adire UI docs",
  });
}
