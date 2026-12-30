import { Avatar } from "@/ui/base/avatar";
import { Link } from "@/ui/base/link";
import type { BlogAuthor as Author } from "@/lib/types";

export function AuthorPhoto({ author }: { author: Author }) {
  return <Avatar src={author.image} name={author.name} size="xs" />;
}

export function AuthorByline({ author }: { author: Author }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar src={author.image} name={author.name} alt="" size="md" />
      <div className="flex flex-col text-sm">
        <span className="font-medium text-heading">{author.name}</span>
        <Link
          external
          href={`https://x.com/${author.x}`}
          variant="plain"
          externalIcon={null}
          className="text-muted hover:text-heading hover:underline hover:underline-offset-4"
        >
          @{author.x}
        </Link>
      </div>
    </div>
  );
}
