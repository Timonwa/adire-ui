import type { BadgeTone } from "@/ui/base/badge";
import { capitalize } from "@/lib/utils/text.utils";

/** Every category a post can have, in the order the blog's filter lists them. */
export const BLOG_CATEGORIES = [
  "announcement",
  "release",
  "news",
  "article",
  "tutorial",
  "guide",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export const BLOG_CATEGORY_TONES: Record<BlogCategory, BadgeTone> = {
  announcement: "primary",
  release: "success",
  news: "info",
  article: "neutral",
  tutorial: "secondary",
  guide: "warning",
};

/** A category as a title, such as "Announcement", for the breadcrumbs and the filter. */
export const toCategoryTitle = (category: BlogCategory) => capitalize(category);

export const isBlogCategory = (value: unknown): value is BlogCategory =>
  BLOG_CATEGORIES.some((category) => category === value);
