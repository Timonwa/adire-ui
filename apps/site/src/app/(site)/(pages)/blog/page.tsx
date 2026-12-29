import type { Metadata } from "next";
import { BlogListContent } from "@/components/blog/BlogListContent";

export const metadata: Metadata = {
  title: "Blog",
  description: "News, releases and stories from building Adire UI.",
  alternates: { types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default function BlogPage() {
  return <BlogListContent />;
}
