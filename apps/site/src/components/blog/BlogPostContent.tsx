import { notFound } from "next/navigation";
import { DocsBody, DocsTitle } from "@/ui/base/docs";
import { Link } from "@/ui/base/link";
import { Breadcrumbs } from "@/ui/composites/breadcrumbs";
import { ROUTES } from "@/lib/config";
import { toCategoryTitle } from "@/lib/constants";
import {
  getPost,
  getPostContent,
  getPostLastModified,
  listPosts,
} from "@/lib/server";
import type { BlogPost } from "@/lib/types";
import { formatDay, toPageUrl } from "@/lib/utils";
import { getMDXComponents } from "@/ui/mdx/mdx-components";
import { JsonLd } from "@/components/seo/JsonLd";
import { toBreadcrumbData, toPostData } from "@/components/seo/structured-data";
import { AuthorByline } from "./BlogAuthor";
import { CategoryBadge } from "./BlogCategory";
import { ShareLinks } from "./ShareLinks";
import { OnThisPage } from "@/ui/blocks/OnThisPage";
import { PreviousNextNav } from "@/ui/blocks/PreviousNextNav";

const toPostLink = (post: BlogPost | undefined) =>
  post && { title: post.title, href: `/blog/${post.slug}` };

export async function BlogPostContent({ slug }: { slug: string }) {
  const post = getPost(slug);
  if (!post) notFound();
  /* Newest first, so the older post is the next one in the list. */
  const posts = listPosts();
  const index = posts.findIndex((entry) => entry.slug === slug);
  const Content = await getPostContent(post);
  const url = toPageUrl(`/blog/${post.slug}`);
  const breadcrumbs = [
    { label: "Blog", href: ROUTES.site.blog },
    {
      label: toCategoryTitle(post.category),
      href: `/blog/category/${post.category}`,
    },
    { label: post.title },
  ];
  const breadcrumbData = toBreadcrumbData(breadcrumbs);
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-12 px-6 pt-10 pb-24">
      <article className="min-w-0 max-w-3xl flex-1">
        <JsonLd data={toPostData(post, getPostLastModified(post))} />
        {breadcrumbData && <JsonLd data={breadcrumbData} />}
        <Breadcrumbs items={breadcrumbs} />
        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Link
            href={`/blog/category/${post.category}`}
            className="inline-flex"
          >
            <CategoryBadge category={post.category} version={post.version} />
          </Link>
          <time dateTime={post.date}>{formatDay(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingMinutes} min read</span>
        </div>
        <DocsTitle>{post.title}</DocsTitle>
        <div className="mt-6">
          <AuthorByline author={post.author} />
        </div>
        <DocsBody>
          <Content components={getMDXComponents()} />
        </DocsBody>
        {/* The column holding the share buttons hides on narrow screens, so they show here instead. */}
        <ShareLinks url={url} title={post.title} className="mt-12 xl:hidden" />
        <PreviousNextNav
          label="More posts"
          previous={toPostLink(posts[index + 1])}
          next={toPostLink(posts[index - 1])}
          className="mt-14"
        />
      </article>
      <aside className="sticky top-28 hidden w-64 shrink-0 flex-col gap-8 self-start xl:flex">
        {post.headings.length > 0 && <OnThisPage headings={post.headings} />}
        <ShareLinks url={url} title={post.title} />
      </aside>
    </div>
  );
}
