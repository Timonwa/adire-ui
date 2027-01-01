import type { Metadata } from "next";
import { HomePageContent } from "@/components/home/HomePageContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  ...pageMetadata({ path: "/", image: "home", imageAlt: "Adire UI" }),
};

export default function HomePage() {
  return <HomePageContent />;
}
