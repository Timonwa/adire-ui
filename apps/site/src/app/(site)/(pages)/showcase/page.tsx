import type { Metadata } from "next";
import { ShowcasePageContent } from "@/components/showcase/ShowcasePageContent";
import { pageMetadata } from "@/components/share/share-metadata";

/* Out of search until it opens, as it's out of the navigation and the sitemap. */
export const metadata: Metadata = {
  robots: { index: false },
  title: "Showcase",
  description: "Apps and websites built with Adire UI.",
  ...pageMetadata({
    path: "/showcase/",
    image: "showcase",
    imageAlt: "Adire UI showcase",
  }),
};

export default function ShowcasePage() {
  return <ShowcasePageContent />;
}
