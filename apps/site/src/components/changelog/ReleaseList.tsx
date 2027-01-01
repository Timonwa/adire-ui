"use client";

import { Fragment, useState } from "react";
import { Badge, type BadgeTone } from "@/ui/base/badge";
import { Code } from "@/ui/base/code";
import { IconButton } from "@/ui/base/icon-button";
import { List, ListItem } from "@/ui/base/list";
import { Separator } from "@/ui/base/separator";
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

/** The releases on a timeline, newest first, with a filter for one package. */
export function ReleaseList({ releases }: { releases: Release[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = releases.filter(
    (release) => filter === "all" || release.pkg === filter,
  );
  const latest = releases[0]?.id;
  return (
    <>
      <div className="mt-8">
        <SegmentedControl
          label="Show releases for"
          hideLabel
          name="changelog-package"
          size="sm"
          value={filter}
          onValueChange={(next) => isFilter(next) && setFilter(next)}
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
                <h2 className="flex items-center gap-2 font-mono text-xl font-semibold tracking-tight text-heading">
                  {release.name}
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
                      <h3 className="text-sm font-semibold text-heading">
                        {group.title}
                      </h3>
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
    </>
  );
}
