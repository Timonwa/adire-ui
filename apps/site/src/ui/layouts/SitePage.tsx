import type { ReactNode } from "react";
import { DocsDescription, DocsTitle } from "@/ui/base/docs";

export interface SitePageProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** A wide page outside the docs, such as the blog's list or the changelog: its title, its lead, and what it holds. */
export function SitePage({ title, description, children }: SitePageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24">
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      {children}
    </div>
  );
}
