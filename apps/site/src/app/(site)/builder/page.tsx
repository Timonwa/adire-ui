import type { Metadata } from "next";
import { BuilderPageContent } from "@/components/builder/BuilderPageContent";

export const metadata: Metadata = {
  title: "Theme builder",
  description:
    "Pick a style, colors and fonts, see them on Adire UI's components, and take the preset code to npx adire-ui theme --preset.",
};

export default function BuilderPage() {
  return <BuilderPageContent />;
}
