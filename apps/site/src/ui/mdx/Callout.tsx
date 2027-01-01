import type { ReactNode } from "react";
import { Alert, type AlertTone } from "@/ui/composites/alert";

export type CalloutType = "note" | "info" | "warning" | "danger";

const TONES: Record<CalloutType, AlertTone> = {
  note: "neutral",
  info: "info",
  warning: "warning",
  danger: "danger",
};

export interface CalloutProps {
  type?: CalloutType;
  title?: ReactNode;
  children?: ReactNode;
}

/** A note or warning written into a docs page, set apart from the text around it. */
export function Callout({ type = "note", title, children }: CalloutProps) {
  return (
    <Alert
      role="note"
      variant="surface"
      tone={TONES[type]}
      title={title}
      className="not-prose my-6"
    >
      {children}
    </Alert>
  );
}
