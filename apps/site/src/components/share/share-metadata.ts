import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/config";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/* Lets a feed reader find the blog's feed from any page's address. */
const FEED = { "application/rss+xml": "/blog/rss.xml" };

/**
 * What every page's metadata adds to its title and description: its main address, since a page answers
 * with and without the trailing slash, the blog's feed, and its share image from `/og/<image>.png`.
 * Next.js replaces a layout's `alternates` and `openGraph` rather than merging them, so each page sets all of it.
 */
export function pageMetadata({
  path,
  image,
  imageAlt,
}: {
  /** The page's address, starting and ending in a slash. */
  path: string;
  image: string;
  imageAlt: string;
}): Pick<Metadata, "alternates" | "openGraph"> {
  return {
    alternates: { canonical: path, types: FEED },
    openGraph: {
      siteName: SITE_NAME,
      type: "website",
      url: path,
      images: [
        {
          url: `/og/${image}.png`,
          type: "image/png",
          ...SHARE_IMAGE_SIZE,
          alt: imageAlt,
        },
      ],
    },
  };
}
