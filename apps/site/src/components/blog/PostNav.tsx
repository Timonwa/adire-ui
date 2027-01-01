import { Separator } from "@/ui/base/separator";
import { Card, CardDescription, CardTitle } from "@/ui/composites/card";
import type { BlogPost } from "@/lib/types";

function PostCard({
  post,
  label,
  end = false,
}: {
  post: BlogPost;
  label: string;
  end?: boolean;
}) {
  return (
    <Card
      href={`/blog/${post.slug}`}
      variant="outline"
      size="sm"
      radius="xl"
      className={end ? "text-end sm:col-start-2" : undefined}
    >
      <CardDescription>{label}</CardDescription>
      <CardTitle headingLevel={2}>{post.title}</CardTitle>
    </Card>
  );
}

export function PostNav({
  older,
  newer,
}: {
  older?: BlogPost;
  newer?: BlogPost;
}) {
  if (!older && !newer) return null;
  return (
    <>
      <Separator className="mt-14" />
      <nav
        aria-label="More posts"
        className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
      >
        {older && <PostCard post={older} label="Previous" />}
        {newer && <PostCard post={newer} label="Next" end />}
      </nav>
    </>
  );
}
