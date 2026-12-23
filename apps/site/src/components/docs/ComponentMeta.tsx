import { BookOpen, FileCode, Tag } from "lucide-react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { GITHUB_URL, NEW_TAB, STORYBOOK_URL } from "@/lib/config";
import type { ComponentEntry } from "@/lib/types";

export interface ComponentMetaProps {
  entry: ComponentEntry;
  tierTitle: string;
  isClient: boolean;
  /** The meta title of the component's stories, which names its Storybook page. */
  storyTitle: string | null;
  /** The adire-ui release the page's examples render, or "unreleased". */
  releaseVersion: string;
  isReleased: boolean;
}

/* Storybook's docs id: "Base/Forms/Button" becomes "base-forms-button". */
const toStorybookId = (title: string) =>
  title.toLowerCase().replace(/\//g, "-").replace(/\s+/g, "-");

/** The tier, "use client" when the file has it, the release the examples show, and links to its source and its stories. */
export function ComponentMeta({
  entry,
  tierTitle,
  isClient,
  storyTitle,
  releaseVersion,
  isReleased,
}: ComponentMetaProps) {
  return (
    <div
      data-pagefind-ignore
      className="mt-5 flex flex-wrap items-center gap-2 text-xs"
    >
      <Badge variant="soft" tone="neutral" radius="md" size="sm">
        {tierTitle}
      </Badge>
      {isClient && (
        <Badge
          variant="soft"
          tone="neutral"
          radius="md"
          size="sm"
          className="font-mono"
        >
          &quot;use client&quot;
        </Badge>
      )}
      {isReleased ? (
        <span className="inline-flex items-center gap-1.5 text-muted">
          <Tag aria-hidden="true" className="size-3.5" />
          Examples show adire-ui{" "}
          <span className="font-mono">{releaseVersion}</span>
        </span>
      ) : (
        <Badge variant="soft" tone="warning" radius="md" size="sm">
          Not released yet
        </Badge>
      )}
      <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
      <Button
        href={`${GITHUB_URL}/blob/main/packages/registry/${entry.path}`}
        {...NEW_TAB}
        variant="ghost"
        tone="neutral"
        size="xs"
        start={<FileCode />}
        className="font-normal text-muted"
      >
        Source<span className="sr-only"> (opens in a new tab)</span>
      </Button>
      {storyTitle && (
        <Button
          href={`${STORYBOOK_URL}?path=/docs/${toStorybookId(storyTitle)}--docs`}
          {...NEW_TAB}
          variant="ghost"
          tone="neutral"
          size="xs"
          start={<BookOpen />}
          className="font-normal text-muted"
        >
          Storybook<span className="sr-only"> (opens in a new tab)</span>
        </Button>
      )}
    </div>
  );
}
