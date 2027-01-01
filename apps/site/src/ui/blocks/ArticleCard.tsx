import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { List } from "@/ui/base/list";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import { cn } from "@/lib/utils";

export interface ArticleCardProps {
  title: string;
  description: string;
  href: string;
  meta?: ReactNode;
  aside?: ReactNode;
  footer?: ReactNode;
  actionLabel?: string;
}

/** A guide or a post: one card, and one link. */
export function ArticleCard({
  title,
  description,
  href,
  meta,
  aside,
  footer,
  actionLabel,
}: ArticleCardProps) {
  return (
    <Card
      href={href}
      variant="outline"
      size="sm"
      radius="xl"
      className="h-full"
    >
      <CardHeader action={aside}>
        {meta && <p className="mb-1 text-xs text-muted">{meta}</p>}
        <CardTitle headingLevel={2}>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {(footer || actionLabel) && (
        <CardFooter className="mt-auto">
          {footer ?? (
            <p
              aria-hidden="true"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-link"
            >
              {actionLabel}
              <ArrowRight className="size-4 rtl:-scale-x-100" />
            </p>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

/** The cards in a grid, each in a `ListItem`. */
export function ArticleGrid({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <List
      marker="none"
      className={cn(
        "not-prose mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4",
        wide && "lg:grid-cols-3",
      )}
    >
      {children}
    </List>
  );
}
