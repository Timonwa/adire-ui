import type { Metadata } from "next";
import { ShowcasePageContent } from "@/components/showcase/ShowcasePageContent";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Apps and websites built with Adire UI.",
};

export default function ShowcasePage() {
  return <ShowcasePageContent />;
}
