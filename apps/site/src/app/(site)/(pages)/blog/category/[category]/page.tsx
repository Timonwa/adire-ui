import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isBlogCategory, toCategoryTitle } from "@/lib/constants";
import { listCategories } from "@/lib/server";
import { BlogListContent } from "@/components/blog/BlogListContent";
import { pageMetadata } from "@/components/share/share-metadata";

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
  if (!isBlogCategory(category)) return {};
  const title = toCategoryTitle(category);
  return {
    title: `${title} posts on React components and themes`,
    description: `${title} posts on the Adire UI blog, about the components, themes, and tools in this React component library for Tailwind CSS v4. Newest posts come first.`,
    ...pageMetadata({
      path: `/blog/category/${category}/`,
      image: "blog",
      imageAlt: "Adire UI blog",
    }),
  };
}

export default async function BlogCategoryPage({
  params,
}: PageProps<"/blog/category/[category]">) {
  const { category } = await params;
  if (!isBlogCategory(category)) notFound();
  return <BlogListContent category={category} />;
}
