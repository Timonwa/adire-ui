import type { Metadata } from "next";
import { SITE_NAME, X_HANDLE } from "@/lib/config";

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
  markdown,
  article,
}: {
  /** The page's address, starting and ending in a slash. */
  path: string;
  image: string;
  imageAlt: string;
  markdown?: string;
  article?: {
    publishedTime: string;
    modifiedTime: string;
    section: string;
    authorHandle: string;
  };
}): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  return {
    alternates: {
      canonical: path,
      types: { ...FEED, ...(markdown && { "text/markdown": markdown }) },
    },
    openGraph: {
      siteName: SITE_NAME,
      ...(article
        ? {
            type: "article",
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            section: article.section,
            authors: `https://x.com/${article.authorHandle}`,
          }
        : { type: "website" }),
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
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      ...(article && { creator: `@${article.authorHandle}` }),
    },
  };
}
