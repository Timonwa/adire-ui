import { BookOpen, FileCode } from "lucide-react";
import { Link } from "@/ui/base/link";
import { GITHUB_URL, STORYBOOK_URL } from "@/lib/config";
import type { ComponentEntry } from "@/lib/types";

export interface ComponentMetaProps {
  entry: ComponentEntry;
  /** The component's Storybook page id, from the registry's build; null when it has none. */
  storybookPath: string | null;
}

const LINK =
  "inline-flex items-center gap-1.5 text-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-heading";

/** Links to the component's source and its Storybook page. */
export function ComponentMeta({ entry, storybookPath }: ComponentMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link
        external
        href={`${GITHUB_URL}/blob/main/packages/registry/${entry.path}`}
        variant="plain"
        className={LINK}
      >
        <FileCode aria-hidden="true" className="size-4" />
        Source
      </Link>
      {storybookPath && (
        <Link
          external
          href={`${STORYBOOK_URL}?path=/docs/${storybookPath}--docs`}
          variant="plain"
          className={LINK}
        >
          <BookOpen aria-hidden="true" className="size-4" />
          Storybook
        </Link>
      )}
    </div>
  );
}
