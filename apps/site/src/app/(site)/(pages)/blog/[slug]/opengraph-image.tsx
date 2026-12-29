import { toCategoryTitle } from "@/lib/constants";
import { getPost, listPosts } from "@/lib/server";
import { SHARE_IMAGE_SIZE, shareImage } from "@/components/share/share-image";

export const dynamic = "force-static";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "An Adire UI blog post";

export function generateStaticParams() {
  const posts = listPosts();
  return posts.length > 0
    ? posts.map((post) => ({ slug: post.slug }))
    : [{ slug: "no-posts-yet" }];
}

export default async function ShareImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug);
  if (!post) return shareImage({ badge: "Blog post", label: "Blog" });
  const category = toCategoryTitle(post.category);
  return shareImage({
    badge: "Blog post",
    label: post.version ? `${category} · v${post.version}` : category,
  });
}
