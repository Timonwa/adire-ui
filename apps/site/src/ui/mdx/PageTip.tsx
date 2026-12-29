import type { ReactNode } from "react";
import { Badge } from "@/ui/base/badge";
import { Alert } from "@/ui/composites/alert";

/** A page's one tip, the first thing in its body: a short label, then a sentence or two of MDX. */
export function PageTip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Alert
      tone="primary"
      variant="soft"
      size="sm"
      icon={false}
      title={
        <Badge tone="primary" variant="solid" size="sm">
          {label}
        </Badge>
      }
      /* Links take the tip's own text color: the plain link color falls short of 4.5:1 on the tint. */
      className="not-prose mb-8 [&_a]:font-medium [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-2 [&_p]:inline"
    >
      {children}
    </Alert>
  );
}
