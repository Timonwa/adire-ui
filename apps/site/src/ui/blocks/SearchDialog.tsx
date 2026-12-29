"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  FileText,
  LayoutGrid,
  Search,
  SquareTerminal,
} from "lucide-react";
import { Link } from "@/ui/base/link";
import { Input } from "@/ui/base/input";
import { Spinner } from "@/ui/base/spinner";
import { Modal } from "@/ui/composites/modal";
import {
  SEARCH_SECTIONS,
  loadPagefind,
  toResult,
  type Pagefind,
  type SearchResult,
  type SearchSection,
} from "@/lib/utils";

const SECTION_ICONS: Record<SearchSection, ReactNode> = {
  Docs: <FileText className="size-4" />,
  Components: <LayoutGrid className="size-4" />,
  CLI: <SquareTerminal className="size-4" />,
  Guides: <BookOpen className="size-4" />,
};

/** The excerpt arrives as HTML with <mark>; it's rebuilt as elements rather than injected. */
function Excerpt({ html }: { html: string }) {
  const parts = html.split(/<mark>|<\/mark>/);
  return (
    <>
      {parts.map((part, index) => {
        const text = part
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
        return index % 2 === 1 ? (
          <mark
            key={index}
            className="rounded-sm bg-accent-soft px-0.5 text-accent-text"
          >
            {text}
          </mark>
        ) : (
          text
        );
      })}
    </>
  );
}

type Status = "idle" | "searching" | "done" | "unavailable";

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [activeIndex, setActiveIndex] = useState(0);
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
    setActiveIndex(0);
    setStatus("done");
  }

  function onQueryChange(next: string) {
    setQuery(next);
    void runSearch(next);
  }

  /* Listed by section, so the arrow keys move in the order the reader sees. */
  const grouped = SEARCH_SECTIONS.map((section) => ({
    section,
    results: results.filter((result) => result.section === section),
  })).filter((group) => group.results.length > 0);
  const ordered = grouped.flatMap((group) => group.results);
  const active = ordered[activeIndex];

  function openResult(result: SearchResult) {
    onOpenChange(false);
    /* The index only holds pages the build wrote, so its addresses are real routes. */
    router.push(result.url as Route);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (ordered.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(
        (index) => (index + step + ordered.length) % ordered.length,
      );
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      openResult(active);
    }
  }

  const optionId = (result: SearchResult) => `${listId}-${result.id}`;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      label="Search the docs"
      width="xl"
      radius="lg"
      padded={false}
      hideClose
      className="max-h-[min(38rem,calc(100vh-1.5rem))] w-[calc(100%-1.5rem)] max-sm:mt-3 sm:mt-24 sm:mb-auto"
      header={
        <div className="flex items-center gap-2.5 px-4">
          <Search aria-hidden="true" className="size-4 shrink-0 text-subtle" />
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              aria-label="Search the docs"
              placeholder="Search the docs"
              data-initial-focus
              role="combobox"
              aria-expanded={ordered.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={active ? optionId(active) : undefined}
              value={query}
              onChange={(event) => onQueryChange(event.currentTarget.value)}
              onKeyDown={onKeyDown}
              /* A bare field: the dialog's own border frames it, as the design draws it. */
              className="h-12 rounded-none border-0 bg-transparent p-0 text-base text-text shadow-none outline-none placeholder:text-subtle focus:shadow-none [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          {status === "searching" && <Spinner size="sm" label="Searching" />}
          <kbd>Esc</kbd>
        </div>
      }
      footer={
        <div className="hidden items-center gap-5 bg-bg-inset px-4 py-2.5 text-xs text-muted sm:flex">
          <span className="flex items-center gap-1.5">
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            to move
          </span>
          <span className="flex items-center gap-1.5">
            <kbd>Enter</kbd>
            to open
          </span>
          <span className="flex items-center gap-1.5">
            <kbd>Esc</kbd>
            to close
          </span>
        </div>
      }
    >
      <div className="text-sm">
        {/* Announced without moving focus off the field. */}
        <p role="status" className="sr-only">
          {status === "done"
            ? `${ordered.length} ${ordered.length === 1 ? "result" : "results"}`
            : ""}
        </p>
        {status === "unavailable" && (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-heading">
              Search runs on the built site
            </p>
            <p className="mt-1 text-muted">
              Run <code>pnpm --filter @adire-ui/site preview</code> to try it
              here.
            </p>
          </div>
        )}
        {status === "done" && ordered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-heading">No results for “{query}”</p>
            <p className="mt-1 text-muted">
              Check the spelling, or search for a component, a theme or a
              command.
            </p>
          </div>
        )}
        {status === "idle" && (
          <p className="px-6 py-14 text-center text-muted">
            Search the docs, the components and the guides.
          </p>
        )}
        <div
          id={listId}
          role="listbox"
          aria-label="Results"
          hidden={ordered.length === 0}
          className="p-2"
        >
          {grouped.map((group) => (
            <div
              key={group.section}
              role="group"
              aria-labelledby={`${listId}-${group.section}`}
              className="pb-1"
            >
              <p
                id={`${listId}-${group.section}`}
                className="px-3 pt-2 pb-1 text-2xs font-semibold tracking-[0.08em] text-subtle uppercase"
              >
                {group.section}
              </p>
              {group.results.map((result) => {
                const isActive = result === active;
                return (
                  <div
                    key={result.id}
                    id={optionId(result)}
                    role="option"
                    aria-selected={isActive}
                    /* Reached by aria-activedescendant from the field, never by Tab. */
                    tabIndex={-1}
                    className="rounded-md hover:bg-neutral-soft aria-selected:bg-neutral-soft"
                    onMouseMove={() => setActiveIndex(ordered.indexOf(result))}
                  >
                    {/* Out of the tab order: the field keeps focus and the arrows move. */}
                    <Link
                      href={result.url}
                      tabIndex={-1}
                      onClick={() => onOpenChange(false)}
                      className="flex items-start gap-3 px-3 py-2"
                    >
                      <span className="mt-0.5 shrink-0 text-subtle">
                        {SECTION_ICONS[result.section]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="font-medium text-heading">
                            {result.title}
                          </span>
                          {result.group && (
                            <span className="text-xs text-subtle">
                              {result.group}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-muted">
                          <Excerpt html={result.excerpt} />
                        </span>
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
