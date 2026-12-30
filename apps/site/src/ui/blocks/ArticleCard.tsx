import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/ui/base/link";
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

/**
 * A guide or a post, from Card's own parts. Card's `href` would make the card one link,
 * but a post's tags are links too, so the title's link covers the card instead.
 */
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
      as="article"
      variant="outline"
      size="sm"
      radius="xl"
      className="relative w-full bg-surface-raised transition-colors focus-within:border-border-strong hover:border-border-strong"
    >
      <CardHeader
        action={aside && <div className="relative z-10">{aside}</div>}
      >
        {meta && <p className="mb-1 text-xs text-muted">{meta}</p>}
        <CardTitle headingLevel={2}>
          {/* The whole card is the link's target, through this overlay. */}
          <Link
            href={href}
            variant="plain"
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {title}
          </Link>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {(footer || actionLabel) && (
        <CardFooter className="mt-auto">
          {footer ? (
            <div className="relative z-10">{footer}</div>
          ) : (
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

export function ArticleGrid({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <ul
      role="list"
      className={cn(
        "not-prose mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4",
        wide && "lg:grid-cols-3",
      )}
    >
      {children}
    </ul>
  );
}
