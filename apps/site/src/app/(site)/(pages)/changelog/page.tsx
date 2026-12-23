import type { Metadata } from "next";
import { getRootPageSource } from "@/lib/server";
import { ChangelogPageContent } from "@/components/changelog/ChangelogPageContent";

export function generateMetadata(): Metadata {
  const source = getRootPageSource("changelog");
  return source ? { title: source.title, description: source.summary } : {};
}

export default function ChangelogPage() {
  return <ChangelogPageContent />;
}
