import type { Heading } from "@/lib/types";

export interface TocListProps {
  headings: Heading[];
  active: string | null;
  onNavigate?: () => void;
}

/** The page's headings as in-page links, the current one marked. */
export function TocList({ headings, active, onNavigate }: TocListProps) {
  return (
    <ul className="flex flex-col gap-2 border-s border-border text-sm">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            onClick={onNavigate}
            aria-current={heading.id === active ? "location" : undefined}
            className="-ms-px block border-s-2 border-transparent ps-3 text-muted transition-colors hover:border-border-strong hover:text-heading aria-[current=location]:border-accent aria-[current=location]:text-accent-text data-[level=3]:ps-6"
            data-level={heading.level}
          >
            {heading.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
