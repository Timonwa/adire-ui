import type { Metadata } from "next";
import { ChangelogPageContent } from "@/components/changelog/ChangelogPageContent";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What changed in each release of the CLI and the components.",
};

export default function ChangelogPage() {
  return <ChangelogPageContent />;
}
