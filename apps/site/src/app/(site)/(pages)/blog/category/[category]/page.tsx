import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isBlogCategory } from "@/lib/constants";
import { listCategories } from "@/lib/server";
import { BlogListContent } from "@/components/blog/BlogListContent";

/* The static export needs one page here; before the first post, that's a not-found page
   nothing links to, which the first post replaces. */
export function generateStaticParams() {
  const categories = listCategories();
  return categories.length > 0
    ? categories.map((category) => ({ category }))
    : [{ category: "no-posts-yet" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  return {
    title: `Blog: ${category}`,
    description: `Adire UI blog posts in ${category}.`,
  };
}

export default async function BlogCategoryPage({
  params,
}: PageProps<"/blog/category/[category]">) {
  const { category } = await params;
  if (!isBlogCategory(category)) notFound();
  return <BlogListContent category={category} />;
}
