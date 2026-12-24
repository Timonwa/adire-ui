import { ComponentThumbnail } from "@/ui/assets/thumbnails/ComponentThumbnail";
import { Link } from "@/ui/base/link";

export interface ComponentCardProps {
  name: string;
  title: string;
  description: string;
  href: string;
}

/** A component on the Components page: a drawing of what it is over its name and one line. */
export function ComponentCard({
  name,
  title,
  description,
  href,
}: ComponentCardProps) {
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface-raised transition-colors focus-within:border-border-strong hover:border-border-strong">
      <div className="h-24 border-b border-border bg-bg-inset p-2 sm:h-32">
        <ComponentThumbnail name={name} />
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-sm font-medium text-heading sm:text-base">
          {/* The whole card is the link's target, through this overlay. */}
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {title}
          </Link>
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </div>
    </div>
  );
}
