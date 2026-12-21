import type { ReactNode } from "react";
import { IconBadge } from "@/ui/base/icon-badge";
import { StatePanel, type StatePanelProps } from "@/ui/components/state-shared";

/* Lucide `inbox` — the generic "nothing has arrived here" icon. */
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

export interface EmptyStateProps extends StatePanelProps {
  /** Icon inside the badge, or false for no badge at all. */
  icon?: ReactNode | false;
}

/**
 * Stands in for content that isn't there — an unfiled list, a search with no
 * matches, a feature not started yet. Say what is missing and give the one action
 * that fills it; "No results" alone leaves the reader with nowhere to go.
 *
 * Ships generic wording, so <EmptyState /> alone is already usable — override both,
 * and pass `description={null}` for a title on its own. Pass `media` instead of
 * `icon` for an illustration that shouldn't sit in a badge.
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
