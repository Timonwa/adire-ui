import type { ReactNode } from "react";
import { Card as AdireUiCard } from "@/ui/composites/card";

export interface CardsProps {
  children?: ReactNode;
}

/** A grid of linking cards, two across from small screens up. */
export function Cards({ children }: CardsProps) {
  return (
    <div className="not-prose grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      {children}
    </div>
  );
}

export interface CardProps {
  title: ReactNode;
  /** An internal path opens in place; an http(s) address opens in a new tab. */
  href?: string;
  icon?: ReactNode;
  children?: ReactNode;
}

/** A card with a title and a line about where it leads; with `href` the whole card is one link. */
export function Card({ title, href, icon, children }: CardProps) {
  const body = (
    <>
      {icon && (
        <span aria-hidden="true" className="text-muted [&_svg]:size-4">
          {icon}
        </span>
      )}
      <span className="block font-medium text-heading">{title}</span>
      {children && (
        <span className="block text-muted [&_p]:m-0">{children}</span>
      )}
    </>
  );
  const isExternal = href !== undefined && /^https?:\/\//.test(href);
  return (
    <AdireUiCard
      variant="outline"
      radius="xl"
      size="sm"
      className="bg-surface-raised transition-colors hover:border-border-strong"
      {...(href
        ? isExternal
          ? { href, target: "_blank", rel: "noopener noreferrer" }
          : { href }
        : {})}
    >
      {body}
      {isExternal && <span className="sr-only"> (opens in new tab)</span>}
    </AdireUiCard>
  );
}
