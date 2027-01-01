import type { Metadata } from "next";
import { ChangelogPageContent } from "@/components/changelog/ChangelogPageContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What changed in each release of the CLI and the components.",
  ...pageMetadata({
    path: "/changelog/",
    image: "changelog",
    imageAlt: "Adire UI changelog",
  }),
};

export default function ChangelogPage() {
  return <ChangelogPageContent />;
}
