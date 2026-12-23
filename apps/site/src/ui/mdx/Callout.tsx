import type { ReactNode } from "react";
import { CircleAlert, Info, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, type AlertTone } from "@/ui/components/alert";

export type CalloutType = "note" | "info" | "warning" | "danger";

/* Each tone draws the design's warning callout in its own colors; a note is the plain
   "Before you start" box, with no icon, its title a heading and its words muted. */
const CALLOUTS: Record<
  CalloutType,
  { tone: AlertTone; icon: ReactNode | false; className: string }
> = {
  note: {
    tone: "neutral",
    icon: false,
    className:
      "border-border bg-surface-raised [&_[data-slot=alert-description]]:text-muted [&_[data-slot=alert-title]]:text-heading",
  },
  info: {
    tone: "info",
    icon: <Info className="size-[18px]" />,
    className:
      "border-info-border bg-info-bg [&_[data-slot=alert-icon]]:text-info-text [&_[data-slot=alert-title]]:text-info-text",
  },
  warning: {
    tone: "warning",
    icon: <CircleAlert className="size-[18px]" />,
    className:
      "border-warning-border bg-warning-bg [&_[data-slot=alert-icon]]:text-warning-text [&_[data-slot=alert-title]]:text-warning-text",
  },
  danger: {
    tone: "danger",
    icon: <OctagonAlert className="size-[18px]" />,
    className:
      "border-danger-border bg-danger-bg [&_[data-slot=alert-icon]]:text-danger-text [&_[data-slot=alert-title]]:text-danger-text",
  },
};

export interface CalloutProps {
  type?: CalloutType;
  title?: ReactNode;
  children?: ReactNode;
}

/** A note or warning set apart from the text, on Adire's Alert. */
export function Callout({ type = "note", title, children }: CalloutProps) {
  const callout = CALLOUTS[type];
  return (
    <Alert
      tone={callout.tone}
      title={title}
      icon={callout.icon}
      /* On the page from the start, so it announces nothing and never scrolls itself into view. */
      live="off"
      reveal={false}
      className={cn(
        "not-prose gap-3 rounded-xl border p-5 text-sm [&_[data-slot=alert-body]]:gap-1 [&_[data-slot=alert-description]]:text-text [&_[data-slot=alert-icon]]:mt-0.5 [&_code]:font-mono [&_code]:text-text [&_p+p]:mt-2 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5",
        callout.className,
      )}
    >
      {children}
    </Alert>
  );
}
