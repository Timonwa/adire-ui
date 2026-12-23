import type { Metadata } from "next";
import { NotFoundPageContent } from "@/components/errors/NotFoundPageContent";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundPageContent />;
}
