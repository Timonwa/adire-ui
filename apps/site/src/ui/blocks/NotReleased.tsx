import { Badge } from "@/ui/base/badge";
import { cn } from "@/lib/utils";

export interface NotReleasedProps {
  /** The component the demo would show, such as "Button". */
  title: string;
  heightClass?: string;
  className?: string;
}

/** Stands in for a demo of a component on main that the latest release doesn't have, so the site never shows what a reader can't install. */
export function NotReleased({
  title,
  heightClass = "h-56",
  className,
}: NotReleasedProps) {
  return (
    <div
      className={cn(
        "not-prose flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong px-6 text-center",
        heightClass,
        className,
      )}
    >
      <Badge variant="soft" tone="neutral" radius="md" size="sm">
        Not released yet
      </Badge>
      <p className="text-sm text-muted">
        {title} is on main. Its examples show here once a release ships it.
      </p>
    </div>
  );
}
