import type { ReactNode } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";

export interface PromoCardProps {
  title: string;
  children: ReactNode;
}

/** A card beside On this page that promotes one thing; the page layout decides what it says. */
export function PromoCard({ title, children }: PromoCardProps) {
  return (
    <Card className="shrink-0">
      <CardHeader>
        <CardTitle headingLevel={2}>{title}</CardTitle>
        <CardDescription className="text-sm">{children}</CardDescription>
      </CardHeader>
    </Card>
  );
}
