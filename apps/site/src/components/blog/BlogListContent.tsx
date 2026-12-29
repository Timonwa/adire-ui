import { DocsDescription, DocsTitle } from "@/ui/base/docs";
import { EmptyState } from "@/ui/composites/empty-state";
import { ArticleCard, ArticleGrid } from "@/ui/blocks/ArticleCard";
import { listCategories, listPosts } from "@/lib/server";
import { formatDay } from "@/lib/utils";
import { AuthorPhoto } from "./BlogAuthor";
import { CategoryBadge, CategoryFilter } from "./BlogCategory";
import type { BlogCategory } from "@/lib/constants";

export function BlogListContent({ category }: { category?: BlogCategory }) {
  const posts = listPosts(category);
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24">
      <DocsTitle>Blog</DocsTitle>
      <DocsDescription>
        News, releases and stories from building Adire UI.
      </DocsDescription>
      <CategoryFilter categories={listCategories()} current={category} />
      {posts.length === 0 ? (
        <EmptyState
          className="mt-12"
          title="No posts yet"
          description="News, releases and stories show here once they're published."
        />
      ) : (
        <ArticleGrid wide>
          {posts.map((post) => (
            <li key={post.slug} className="flex">
              <ArticleCard
                title={post.title}
                description={post.description}
                href={`/blog/${post.slug}`}
                meta={
                  <>
                    <time dateTime={post.date}>{formatDay(post.date)}</time> ·{" "}
                    {post.readingMinutes} min read
                  </>
                }
                aside={<AuthorPhoto author={post.author} />}
                footer={
                  <CategoryBadge
                    category={post.category}
                    version={post.version}
                  />
                }
                actionLabel="Read the post"
              />
            </li>
          ))}
        </ArticleGrid>
      )}
    </div>
  );
}
