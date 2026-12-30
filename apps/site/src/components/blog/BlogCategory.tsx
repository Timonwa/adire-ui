import { Badge } from "@/ui/base/badge";
import { Link } from "@/ui/base/link";
import { TabsNav } from "@/ui/composites/tabs-nav";
import {
  BLOG_CATEGORY_TONES,
  toCategoryTitle,
  type BlogCategory,
} from "@/lib/constants";

export function CategoryBadge({
  category,
  version,
}: {
  category: BlogCategory;
  version?: string;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Link href={`/blog/category/${category}`} variant="plain">
        <Badge tone={BLOG_CATEGORY_TONES[category]} variant="soft" size="sm">
          {category}
        </Badge>
      </Link>
      {version && (
        <Badge tone={BLOG_CATEGORY_TONES[category]} variant="soft" size="sm">
          v{version}
        </Badge>
      )}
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
