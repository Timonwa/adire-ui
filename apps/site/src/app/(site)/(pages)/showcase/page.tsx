import type { Metadata } from "next";
import { ShowcasePageContent } from "@/components/showcase/ShowcasePageContent";
import { pageMetadata } from "@/components/share/share-metadata";

/* Out of search until it opens, as it's out of the navigation and the sitemap. */
export const metadata: Metadata = {
  robots: { index: false },
  title: "Showcase: React apps and websites to explore",
  description:
    "See apps and websites built with Adire UI, the React component library for Tailwind CSS v4. Visit each one for ideas, then add your own with a pull request.",
  ...pageMetadata({
    path: "/showcase/",
    image: "showcase",
    imageAlt: "Adire UI showcase",
  }),
};

export default function ShowcasePage() {
  return <ShowcasePageContent />;
}
