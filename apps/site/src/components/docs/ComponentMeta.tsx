import { BookOpen, FileCode } from "lucide-react";
import { ExternalLink } from "@/ui/base/external-link";
import { Link } from "@/ui/base/link";
import { GITHUB_URL, STORYBOOK_URL } from "@/lib/config";
import type { ComponentEntry } from "@/lib/types";

export interface ComponentMetaProps {
  entry: ComponentEntry;
  /** The component's Storybook page id, from the registry's build; null when it has none. */
  storybookPath: string | null;
}

/* The text color made for the accent tint: the plain link color falls short of 4.5:1 on it. */
const TIP_LINK =
  "font-medium text-accent-text underline underline-offset-2 hover:decoration-2";

const LINK =
  "inline-flex items-center gap-1.5 text-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-heading";

/** Links to the component's source and its Storybook page, and a pointer to the AI tools. */
export function ComponentMeta({ entry, storybookPath }: ComponentMetaProps) {
  return (
    <div data-pagefind-ignore className="mt-5 flex flex-col gap-4 text-sm">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <ExternalLink
          href={`${GITHUB_URL}/blob/main/packages/registry/${entry.path}`}
          variant="none"
          className={LINK}
        >
          <FileCode aria-hidden="true" className="size-4" />
          Source
        </ExternalLink>
        {storybookPath && (
          <ExternalLink
            href={`${STORYBOOK_URL}?path=/docs/${storybookPath}--docs`}
            variant="none"
            className={LINK}
          >
            <BookOpen aria-hidden="true" className="size-4" />
            Storybook
          </ExternalLink>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-accent-soft px-3 py-2 text-text">
        <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
          AI tip
        </span>
        <span>
          Building with an AI tool? Connect the{" "}
          <Link
            href="/docs/get-started/mcp-server"
            variant="none"
            className={TIP_LINK}
          >
            MCP server
          </Link>{" "}
          or add the{" "}
          <Link
            href="/docs/get-started/ai-tools"
            variant="none"
            className={TIP_LINK}
          >
            agent skill
          </Link>
          .
        </span>
      </p>
    </div>
  );
}
