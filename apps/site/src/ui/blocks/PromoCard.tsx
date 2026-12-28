import type { ReactNode } from "react";
import { Card, CardDescription, CardTitle } from "@/ui/components/card";

export interface PromoCardProps {
  title: string;
  children: ReactNode;
}

/** A card beside On this page that promotes one thing; the page layout decides what it says. */
export function PromoCard({ title, children }: PromoCardProps) {
  return (
    <Card
      variant="outline"
      tone="neutral"
      size="sm"
      radius="xl"
      /* Raised, so it stands out beside the page outline rather than sinking into the page. */
      className="shrink-0 bg-surface-raised"
    >
      <CardTitle headingLevel={2} className="text-heading">
        {title}
      </CardTitle>
      <CardDescription className="mt-1">{children}</CardDescription>
    </Card>
  );
}
