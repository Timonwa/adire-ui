import type { ReactNode } from "react";
import { IconBadge } from "@/ui/base/icon-badge";
import { StatePanel, type StatePanelProps } from "@/ui/components/state-shared";

/* Lucide `inbox`: the generic "nothing has arrived here" icon. */
const DEFAULT_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

/** EmptyState's props: the shared panel props, plus `icon`. */
export interface EmptyStateProps extends StatePanelProps {
  /**
   * The icon inside the badge above the title, or `false` for no badge. Pass `media`
   * instead for an illustration that shouldn't sit in a badge.
   * @default An inbox icon
   */
  icon?: ReactNode | false;
}

/**
 * Stands in for content that isn't there, such as an empty list or a search with no
 * matches. Say what's missing and offer the action that fills it.
 */
export function EmptyState({
  icon,
  size = "md",
  media,
  title = "Nothing to show yet",
  description = "Anything added will appear here.",
  ...props
}: EmptyStateProps) {
  return (
    <StatePanel
      /* The panel, built on StatePanel, with its parts as `state-panel-*` slots. */
      data-slot="empty-state"
      size={size}
      title={title}
      description={description}
      media={
        media ??
        (icon === false ? undefined : (
          <IconBadge variant="soft" tone="neutral" size={size}>
            {icon ?? DEFAULT_ICON}
          </IconBadge>
        ))
      }
      {...props}
    />
  );
}
