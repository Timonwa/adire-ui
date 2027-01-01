import type { Metadata } from "next";
import { BuilderPageContent } from "@/components/builder/BuilderPageContent";
import { SITE_NAME } from "@/lib/config";
import { JsonLd } from "@/components/seo/JsonLd";
import { toBuilderData } from "@/components/seo/structured-data";
import { pageMetadata } from "@/components/share/share-metadata";

const TITLE = "Theme builder for React and Tailwind CSS v4";
const DESCRIPTION =
  "Make an Adire UI theme: pick a style, colors, and fonts, and see them on a sample app. It checks the contrast, then gives you one command to add the theme.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...pageMetadata({
    path: "/builder/",
    image: "builder",
    imageAlt: "Adire UI theme builder",
  }),
};

export default function BuilderPage() {
  return (
    <>
      <JsonLd data={toBuilderData(`${SITE_NAME} theme builder`, DESCRIPTION)} />
      <BuilderPageContent />
    </>
  );
}
