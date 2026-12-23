import type { Metadata } from "next";
import { NotFoundPageContent } from "@/components/errors/NotFoundPageContent";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundPageContent />;
}
