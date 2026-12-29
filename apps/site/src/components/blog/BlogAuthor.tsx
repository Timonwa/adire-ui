import { Avatar } from "@/ui/base/avatar";
import { ExternalLink } from "@/ui/base/external-link";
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
        <ExternalLink
          href={`https://x.com/${author.x}`}
          variant="none"
          hideIcon
          className="text-muted hover:text-heading hover:underline hover:underline-offset-4"
        >
          @{author.x}
        </ExternalLink>
      </div>
    </div>
  );
}
