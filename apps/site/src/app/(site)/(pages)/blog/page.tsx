import type { Metadata } from "next";
import { BlogListContent } from "@/components/blog/BlogListContent";
import { pageMetadata } from "@/components/share/share-metadata";

export const metadata: Metadata = {
  title: "Blog",
  description: "News, releases and stories from building Adire UI.",
  ...pageMetadata({ path: "/blog/", image: "blog", imageAlt: "Adire UI blog" }),
};

export default function BlogPage() {
  return <BlogListContent />;
}
