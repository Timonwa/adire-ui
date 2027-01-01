import type { Metadata } from "next";
import { ChangelogPageContent } from "@/components/changelog/ChangelogPageContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: "Changelog: every component and CLI release",
  description:
    "See what's new, changed, and fixed in every release of Adire UI, the React component library for Tailwind CSS v4, from its components and themes to its CLI.",
  ...pageMetadata({
    path: "/changelog/",
    image: "changelog",
    imageAlt: "Adire UI changelog",
  }),
};

export default function ChangelogPage() {
  return <ChangelogPageContent />;
}
