import type { Metadata } from "next";
import { BuilderPageContent } from "@/components/builder/BuilderPageContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: "Theme builder",
  description:
    "Pick a style, colors, and fonts, watch real components change, and take the theme into your app with one command.",
  ...pageMetadata({
    path: "/builder/",
    image: "builder",
    imageAlt: "Adire UI theme builder",
  }),
};

export default function BuilderPage() {
  return <BuilderPageContent />;
}
