import type { Metadata } from "next";
import { ShowcasePageContent } from "@/components/showcase/ShowcasePageContent";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Projects built with Adire UI.",
};

export default function ShowcasePage() {
  return <ShowcasePageContent />;
}
