import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * Next.js's link with prefetching off: the site is static files, and a page downloads another only
 * when its link is clicked, never as links scroll into view or are hovered.
 */
export function StaticLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
