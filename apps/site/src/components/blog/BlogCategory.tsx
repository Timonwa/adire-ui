import { Badge } from "@/ui/base/badge";
import { TabsNav } from "@/ui/composites/tabs-nav";
import {
  BLOG_CATEGORY_TONES,
  toCategoryTitle,
  type BlogCategory,
} from "@/lib/constants";

/** A post's category, and its version when it's a release. */
export function CategoryBadge({
  category,
  version,
}: {
  category: BlogCategory;
  version?: string;
}) {
  const tone = BLOG_CATEGORY_TONES[category];
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge tone={tone}>{toCategoryTitle(category)}</Badge>
      {version && <Badge tone={tone}>v{version}</Badge>}
    </span>
  );
}

export function CategoryFilter({
  categories,
  current,
}: {
  categories: BlogCategory[];
  current?: BlogCategory;
}) {
  if (categories.length === 0) return null;
  return (
    <TabsNav
      label="Filter by category"
      current={current ?? "all"}
      className="mt-10"
      items={[
        { value: "all", label: "All", href: "/blog" },
        ...categories.map((category) => ({
          value: category,
          label: toCategoryTitle(category),
          href: `/blog/category/${category}`,
        })),
      ]}
    />
  );
}
