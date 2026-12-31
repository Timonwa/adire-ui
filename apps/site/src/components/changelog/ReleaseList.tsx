"use client";

import { Fragment, useState } from "react";
import { Link2 } from "lucide-react";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import type { Release, ReleasePackage } from "@/lib/types";
import { Link } from "@/ui/base/link";

type Filter = ReleasePackage | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "cli", label: "CLI (adire-ui)" },
  { value: "ui", label: "Components (adire-ui-registry)" },
];

const PACKAGE_BADGES: Record<
  ReleasePackage,
  { label: string; className: string }
> = {
  cli: { label: "CLI", className: "bg-info-soft text-info-text" },
  ui: { label: "Components", className: "bg-success-soft text-success-text" },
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
            <code key={index}>{part}</code>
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
      <div className="mt-8 border-b border-border pb-8">
        <SegmentedControl
          label="Show releases for"
          hideLabel
          name="changelog-package"
          size="sm"
          className="[&_:checked+label]:text-heading"
          value={filter}
          onValueChange={(next) => isFilter(next) && setFilter(next)}
          options={FILTERS}
        />
      </div>
      <div className="mt-10 flex flex-col">
        {shown.map((release, index) => {
          const badge = PACKAGE_BADGES[release.pkg];
          const isLast = index === shown.length - 1;
          return (
            <section
              key={release.id}
              id={release.id}
              aria-labelledby={`${release.id}-heading`}
              className="grid scroll-mt-32 grid-cols-1 gap-3 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-8"
            >
              <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start md:gap-1.5 md:pt-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-xs ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {release.id === latest && (
                    <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-xs font-medium text-accent-text">
                      Latest
                    </span>
                  )}
                </div>
                {release.date && (
                  <time dateTime={release.date} className="text-sm text-muted">
                    {formatDate(release.date)}
                  </time>
                )}
              </div>
              <div
                className={`relative md:border-s md:border-border md:ps-8 ${isLast ? "" : "pb-12"}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-2 -start-[5px] hidden size-[9px] rounded-full border-2 border-bg md:block ${release.id === latest ? "bg-accent" : "bg-border-strong"}`}
                />
                <h2
                  id={`${release.id}-heading`}
                  className="flex items-center gap-2 text-xl font-semibold tracking-tight text-heading"
                >
                  <span className="font-mono">{release.name}</span>
                  <Link
                    href={`#${release.id}`}
                    aria-label={`Link to ${release.name}`}
                    className="text-subtle opacity-60 transition-opacity hover:text-text hover:opacity-100"
                  >
                    <Link2 aria-hidden="true" className="size-4" />
                  </Link>
                </h2>
                <div className="mt-5 flex flex-col gap-6">
                  {release.groups.map((group) => (
                    <div key={group.title}>
                      <h3 className="text-sm font-semibold text-heading">
                        {group.title}
                      </h3>
                      <ul className="mt-2.5 flex flex-col gap-2 text-[0.9375rem] leading-relaxed text-text">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="relative ps-4 before:absolute before:start-0 before:top-[0.6875rem] before:size-1.5 before:rounded-full before:bg-border-strong"
                          >
                            <ItemText text={item} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
