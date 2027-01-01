import type { ReactNode } from "react";
import { List, ListItem } from "@/ui/base/list";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import {
  Card as AdireUiCard,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";

export interface CardsProps {
  children?: ReactNode;
}

/** A grid of linking cards, two across from small screens up. */
export function Cards({ children }: CardsProps) {
  return (
    <List
      marker="none"
      className="not-prose grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
    >
      {children}
    </List>
  );
}

export interface CardProps {
  title: ReactNode;
  /** An internal path opens in place; an http(s) address opens in a new tab. */
  href?: string;
  icon?: ReactNode;
  children?: ReactNode;
}

/** One card in `Cards`: a title and a line about where it leads; with `href` the whole card is one link. */
export function Card({ title, href, icon, children }: CardProps) {
  const isExternal = href !== undefined && /^https?:\/\//.test(href);
  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="text-muted [&_svg]:size-4">
          {icon}
        </span>
      )}
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {children && <div className="text-muted">{children}</div>}
      </CardHeader>
      {isExternal && <VisuallyHidden> (opens in new tab)</VisuallyHidden>}
    </>
  );
  return (
    <ListItem>
      {href ? (
        <AdireUiCard
          href={href}
          className="h-full"
          {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {content}
        </AdireUiCard>
      ) : (
        <AdireUiCard className="h-full">{content}</AdireUiCard>
      )}
    </ListItem>
  );
}
