/* Parked: see README in this folder. Not part of the registry. */
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { SectionHeader, type SectionHeaderProps } from "./section-header";

export interface PageHeaderProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  title: ReactNode;
  description?: ReactNode;
  /** Primary and secondary actions for the page. */
  actions?: ReactNode;
  /** The trail above the title — a Breadcrumbs, usually. */
  breadcrumbs?: ReactNode;
  /** Status chips, counts or timestamps under the title. */
  meta?: ReactNode;
  size?: SectionHeaderProps["size"];
  /** Rule under the header, separating it from the page body. */
  divided?: boolean;
}

/**
 * The top of a page: trail, title, supporting line, metadata and actions. The
 * title is an `h1`, because a page has exactly one — that is the difference
 * between this and section-header, which starts at `h2`.
 */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
  meta,
  size = "xl",
  divided = false,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3",
        divided && "border-b border-border pb-4",
        className,
      )}
      {...props}
    >
      {breadcrumbs}

      {/* Level 1 is the whole difference from a section header. */}
      <SectionHeader
        title={title}
        description={description}
        actions={actions}
        headingLevel={1}
        size={size}
      />

      {meta && (
        <div className="flex flex-wrap items-center gap-2 text-muted">
          {meta}
        </div>
      )}
    </header>
  );
}
