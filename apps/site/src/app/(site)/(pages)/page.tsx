import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/config";
import { HomePageContent } from "@/components/home/HomePageContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME}: React components you own, for Tailwind CSS v4`,
  },
  description: `${SITE_DESCRIPTION} Set it up with one command.`,
  ...pageMetadata({ path: "/", image: "home", imageAlt: "Adire UI" }),
};

export default function HomePage() {
  return <HomePageContent />;
}
