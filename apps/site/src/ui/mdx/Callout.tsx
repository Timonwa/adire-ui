import type { ReactNode } from "react";
import { CircleAlert, Info, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalloutType = "note" | "info" | "warning" | "danger";

const CALLOUTS: Record<
  CalloutType,
  { icon: ReactNode; box: string; accent: string; text: string }
> = {
  note: {
    icon: null,
    box: "border-border bg-surface-raised",
    accent: "text-heading",
    text: "text-muted",
  },
  info: {
    icon: <Info />,
    box: "border-info-border bg-info-bg",
    accent: "text-info-text",
    text: "text-text",
  },
  warning: {
    icon: <CircleAlert />,
    box: "border-warning-border bg-warning-bg",
    accent: "text-warning-text",
    text: "text-text",
  },
  danger: {
    icon: <OctagonAlert />,
    box: "border-danger-border bg-danger-bg",
    accent: "text-danger-text",
    text: "text-text",
  },
};

export interface CalloutProps {
  type?: CalloutType;
  title?: ReactNode;
  children?: ReactNode;
}

/** A note or warning written into a docs page, set apart from the text around it. */
export function Callout({ type = "note", title, children }: CalloutProps) {
  const callout = CALLOUTS[type];
  return (
    <div
      role="note"
      className={cn(
        "not-prose my-6 flex gap-3 rounded-xl border p-5 text-sm",
        callout.box,
      )}
    >
      {callout.icon && (
        <span
          aria-hidden="true"
          className={cn("mt-0.5 shrink-0 [&_svg]:size-[18px]", callout.accent)}
        >
          {callout.icon}
        </span>
      )}
      <div
        className={cn(
          "flex min-w-0 flex-col gap-1 [&_code]:font-mono [&_p+p]:mt-2 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5",
          callout.text,
        )}
      >
        {title && (
          <p className={cn("font-semibold", callout.accent)}>{title}</p>
        )}
        {children}
      </div>
    </div>
  );
}
