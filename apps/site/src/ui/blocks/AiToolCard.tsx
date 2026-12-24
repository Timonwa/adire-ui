import { Link } from "@/ui/base/link";
import { Card, CardDescription, CardTitle } from "@/ui/components/card";

/** Points an AI tool at the site's plain-text copies, beside On this page. */
export function AiToolCard() {
  return (
    <Card
      variant="outline"
      tone="neutral"
      size="sm"
      radius="xl"
      /* Raised, so it stands out beside the page outline rather than sinking into the page. */
      className="shrink-0 bg-surface-raised"
    >
      <CardTitle headingLevel={2} className="text-heading">
        Using an AI tool?
      </CardTitle>
      <CardDescription className="mt-1">
        Point it at{" "}
        {/* A plain anchor: llms.txt is a text file, not a page, so the router can't open it. */}
        <Link
          as="a"
          href="/llms.txt"
          className="font-mono text-text underline decoration-border-strong underline-offset-2 transition-colors hover:text-heading hover:decoration-heading"
        >
          /llms.txt
        </Link>
        , or copy this page as Markdown.
      </CardDescription>
    </Card>
  );
}
