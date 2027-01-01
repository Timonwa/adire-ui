"use client";

import { Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Badge, type BadgeTone } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Code } from "@/ui/base/code";
import { IconButton } from "@/ui/base/icon-button";
import { List, ListItem } from "@/ui/base/list";
import { Separator } from "@/ui/base/separator";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import { EmptyState } from "@/ui/composites/empty-state";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import { Timeline, TimelineItem } from "@/ui/composites/timeline";
import { GitHubMark } from "@/ui/assets/GitHubMark";
import { GITHUB_URL, NEW_TAB } from "@/lib/config";
import type { Release, ReleasePackage } from "@/lib/types";

type Filter = ReleasePackage | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "cli", label: "CLI (adire-ui)" },
  { value: "ui", label: "Components (adire-ui-registry)" },
];

const PACKAGE_BADGES: Record<
  ReleasePackage,
  { label: string; tone: BadgeTone }
> = {
  cli: { label: "CLI", tone: "info" },
  ui: { label: "Components", tone: "success" },
};

/* How many releases show at first, and how many more each press adds. */
const PAGE_SIZE = 10;

const isFilter = (value: string): value is Filter =>
  FILTERS.some((filter) => filter.value === value);

/* Dates read in the reader's language but always as the same day, wherever they are. */
function formatDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function ItemText({ text }: { text: string }) {
  return (
    <>
      {text
        .split("`")
        .map((part, index) =>
          index % 2 === 1 ? (
            <Code key={index}>{part}</Code>
          ) : (
            <Fragment key={index}>{part}</Fragment>
          ),
        )}
    </>
  );
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/* The release an address such as /changelog#adire-ui-0-1-0 points at, "" for none. */
function useLinkedRelease(): string {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
}

/** The releases on a timeline, newest first, ten at a time, with a filter for one package. */
export function ReleaseList({ releases }: { releases: Release[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const linkedId = useLinkedRelease();
  const matches = releases.filter(
    (release) => filter === "all" || release.pkg === filter,
  );
  /* A link to an older release opens the list as far as that release. */
  const linkedIndex = matches.findIndex((release) => release.id === linkedId);
  const shown = matches.slice(0, Math.max(limit, linkedIndex + 1));
  const firstHidden = matches[shown.length];

  /* The browser looks for the linked release before the list has opened that far. */
  useEffect(() => {
    if (linkedId) document.getElementById(linkedId)?.scrollIntoView();
  }, [linkedId]);

  if (releases.length === 0)
    return (
      <EmptyState
        className="mt-12"
        title="No releases yet"
        description="Each release of the CLI and the components shows here once it's out."
      />
    );

  const showOlder = () => {
    flushSync(() => setLimit(shown.length + PAGE_SIZE));
    /* The button moves down or goes, so focus lands on the first release it added. */
    if (firstHidden)
      document
        .getElementById(firstHidden.id)
        ?.querySelector("h2")
        ?.focus({ preventScroll: true });
  };

  const latest = releases[0]?.id;
  return (
    /* Narrower than the page, so a long note stays easy to read. */
    <div className="max-w-4xl">
      <div className="mt-8">
        <SegmentedControl
          label="Show releases for"
          hideLabel
          name="changelog-package"
          size="sm"
          value={filter}
          onValueChange={(next) => {
            if (!isFilter(next)) return;
            setFilter(next);
            setLimit(PAGE_SIZE);
          }}
          options={FILTERS}
        />
      </div>
      <Separator className="mt-8" />
      {/* On wide screens the date sits in the space to the start of the line. */}
      <Timeline marker="dot" className="mt-10 md:ps-44">
        {shown.map((release) => {
          const badge = PACKAGE_BADGES[release.pkg];
          const isLatest = release.id === latest;
          return (
            <TimelineItem
              key={release.id}
              id={release.id}
              tone={isLatest ? "primary" : undefined}
              className="scroll-mt-32"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2 md:absolute md:end-full md:top-0 md:me-4 md:w-40 md:flex-col md:items-start">
                  <div className="flex items-center gap-2">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                    {isLatest && <Badge tone="primary">Latest</Badge>}
                  </div>
                  {release.date && (
                    <time
                      dateTime={release.date}
                      className="text-sm text-muted"
                    >
                      {formatDate(release.date)}
                    </time>
                  )}
                </div>
                <h2
                  tabIndex={-1}
                  className="flex items-center gap-2 font-mono text-xl font-semibold tracking-tight text-heading"
                >
                  {/* The badge says which package, but a list of headings has no badges. */}
                  <span>
                    <VisuallyHidden>{badge.label} </VisuallyHidden>
                    {release.version}
                  </span>
                  <IconButton
                    href={`${GITHUB_URL}/releases/tag/${release.name.replace(" ", "@")}`}
                    {...NEW_TAB}
                    label={`${release.name} on GitHub (opens in a new tab)`}
                    variant="ghost"
                    tone="neutral"
                    size="xs"
                  >
                    <GitHubMark />
                  </IconButton>
                </h2>
                <div className="mt-5 flex flex-col gap-6">
                  {release.groups.map((group) => (
                    <div key={group.title}>
                      {group.title && (
                        <h3 className="text-sm font-semibold text-heading">
                          {group.title}
                        </h3>
                      )}
                      <List marker="dot" className="mt-2.5">
                        {group.items.map((item) => {
                          const [text = "", ...points] = item.split("\n- ");
                          return (
                            <ListItem key={item}>
                              <ItemText text={text} />
                              {points.length > 0 && (
                                <List marker="dot" className="mt-2">
                                  {points.map((point) => (
                                    <ListItem key={point}>
                                      <ItemText text={point} />
                                    </ListItem>
                                  ))}
                                </List>
                              )}
                            </ListItem>
                          );
                        })}
                      </List>
                    </div>
                  ))}
                </div>
              </div>
            </TimelineItem>
          );
        })}
      </Timeline>
      {firstHidden && (
        <Button
          variant="outline"
          tone="neutral"
          className="mt-12 bg-surface-raised"
          onClick={showOlder}
        >
          Older releases
        </Button>
      )}
    </div>
  );
}
