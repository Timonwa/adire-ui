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
        <Badge tone="primary" variant="solid">
          {label}
        </Badge>
      }
      className="not-prose mb-8"
    >
      {children}
    </Alert>
  );
}
