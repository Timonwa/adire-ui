import type { Metadata } from "next";
import { BlogListContent } from "@/components/blog/BlogListContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: "Blog: news, releases, and how it's all made",
  description:
    "Read the Adire UI blog for news, release notes, and the stories behind the components, themes, and tools in this React component library for Tailwind CSS v4.",
  ...pageMetadata({ path: "/blog/", image: "blog", imageAlt: "Adire UI blog" }),
};

export default function BlogPage() {
  return <BlogListContent />;
}
