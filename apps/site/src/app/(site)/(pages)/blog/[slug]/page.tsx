import type { Metadata } from "next";
import { getPost, listPosts } from "@/lib/server";
import { BlogPostContent } from "@/components/blog/BlogPostContent";
import { pageMetadata } from "@/components/share/share-metadata";

/* The static export needs one page here; before the first post, that's a not-found page
   nothing links to, which the first post replaces. */
export function generateStaticParams() {
  const posts = listPosts();
  return posts.length > 0
    ? posts.map((post) => ({ slug: post.slug }))
    : [{ slug: "no-posts-yet" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    ...pageMetadata({
      path: `/blog/${post.slug}/`,
      image: `blog/${post.slug}`,
      imageAlt: "An Adire UI blog post",
    }),
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  return <BlogPostContent slug={(await params).slug} />;
}
