"use client";

import { useRef, useState, type ReactNode } from "react";
import { BookOpen, FileText, LayoutGrid, SquareTerminal } from "lucide-react";
import { Code } from "@/ui/base/code";
import { Mark } from "@/ui/base/mark";
import { CommandMenu } from "@/ui/composites/command-menu";
import {
  SEARCH_SECTIONS,
  loadPagefind,
  toResult,
  type Pagefind,
  type SearchResult,
  type SearchSection,
} from "@/lib/utils";

const SECTION_ICONS: Record<SearchSection, ReactNode> = {
  Docs: <FileText aria-hidden="true" />,
  Components: <LayoutGrid aria-hidden="true" />,
  CLI: <SquareTerminal aria-hidden="true" />,
  Guides: <BookOpen aria-hidden="true" />,
};

/** The excerpt arrives as HTML with <mark>; it's rebuilt as elements rather than injected. */
function Excerpt({ html }: { html: string }) {
  const parts = html.split(/<mark>|<\/mark>/);
  return (
    /* Two lines, because the matched words are often past the end of the first on a phone. */
    <span className="line-clamp-2 whitespace-normal">
      {parts.map((part, index) => {
        const text = part
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
        return index % 2 === 1 ? <Mark key={index}>{text}</Mark> : text;
      })}
    </span>
  );
}

type Status = "idle" | "searching" | "done" | "unavailable";

/** The site's search: Adire UI's CommandMenu, with its results from the index of every page. */
export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const pagefind = useRef<Pagefind | null | undefined>(undefined);
  const latest = useRef(0);

  async function runSearch(next: string) {
    const ticket = ++latest.current;
    if (!next.trim()) {
      setResults([]);
      setStatus("idle");
      return;
    }
    setStatus("searching");
    if (pagefind.current === undefined) pagefind.current = await loadPagefind();
    const engine = pagefind.current;
    if (!engine) {
      setStatus("unavailable");
      return;
    }
    const found = await engine.search(next);
    const pages = await Promise.all(
      found.results
        .slice(0, 12)
        .map((result) => toResult(result.id, result.data)),
    );
    /* A slower, older search must not replace a newer one's results. */
    if (ticket !== latest.current) return;
    setResults(pages);
    setStatus("done");
  }

  const groups = SEARCH_SECTIONS.map((section) => ({
    label: section,
    options: results
      .filter((result) => result.section === section)
      .map((result) => ({
        value: result.id,
        href: result.url,
        icon: SECTION_ICONS[section],
        label: result.group ? (
          <>
            {result.title}{" "}
            <span className="text-xs text-subtle">{result.group}</span>
          </>
        ) : (
          result.title
        ),
        description: <Excerpt html={result.excerpt} />,
      })),
  })).filter((group) => group.options.length > 0);

  const messages: Record<Status, ReactNode> = {
    idle: "Search components, commands, and guides.",
    searching: undefined,
    done: `No results for “${query}”. Check the spelling, or search for a component, a theme, or a command.`,
    unavailable: (
      <>
        Search runs on the built site. Run{" "}
        <Code>pnpm --filter @adire-ui/site preview</Code> to try it here.
      </>
    ),
  };

  return (
    <CommandMenu
      open={open}
      onOpenChange={onOpenChange}
      items={groups}
      filter={false}
      inputValue={query}
      onInputValueChange={(next) => {
        setQuery(next);
        void runSearch(next);
      }}
      loading={status === "searching"}
      empty={messages[status]}
      width="xl"
      label="Search the docs"
      placeholder="Search the docs"
      labels={{ search: "Search the docs" }}
      footer={null}
    />
  );
}
