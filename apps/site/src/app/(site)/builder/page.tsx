import type { Metadata } from "next";
import { BuilderPageContent } from "@/components/builder/BuilderPageContent";

export const metadata: Metadata = {
  title: "Theme builder",
  description:
    "Pick a style, colors and fonts, watch real components change, and take the theme into your app with one command.",
};

export default function BuilderPage() {
  return <BuilderPageContent />;
}
