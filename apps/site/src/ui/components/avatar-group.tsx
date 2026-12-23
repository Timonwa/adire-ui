import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { RADII } from "@/lib/utils/scales";
import {
  Avatar,
  type AvatarRadius,
  type AvatarSize,
  type AvatarTone,
} from "@/ui/base/avatar";

/* Overlap is a quarter of the avatar, so the ladder tracks the size ladder
   instead of one hardcoded offset that looks wrong at both ends. */
const OVERLAPS: Record<AvatarSize, string> = {
  xs: "-ms-1.5",
  sm: "-ms-2",
  md: "-ms-2.5",
  lg: "-ms-3",
  xl: "-ms-4",
  "2xl": "-ms-5",
  "3xl": "-ms-6",
};

const COUNT_TEXT: Record<AvatarSize, string> = {
  xs: "text-2xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-lg",
  "2xl": "text-xl",
  "3xl": "text-2xl",
};

const COUNT_SIZE: Record<AvatarSize, string> = {
  xs: "size-6",
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
  xl: "size-16",
  "2xl": "size-20",
  "3xl": "size-24",
};

export interface AvatarGroupPerson {
  /** Drives initials, the auto tone, and the accessible name. */
  name: string;
  src?: string | null;
  alt?: string;
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  people: AvatarGroupPerson[];
  /** Accessible name for the list — "Attendees", "Reviewers". */
  label: string;
  /** How many faces to show; anyone past this becomes the count. */
  maxVisible?: number;
  size?: AvatarSize;
  radius?: AvatarRadius;
  tone?: AvatarTone;
  /** Wording for the count of people not shown — read aloud in place of "+3". */
  remainingLabel?: (count: number) => string;
  /**
   * Color of the ring that cuts each face out of the one behind it. Defaults
   * to the page background; pass `ring-card-bg` when the group sits on a card,
   * or the ring will be the wrong color against that surface.
   */
  ringClassName?: string;
}

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const defaultRemainingLabel = (count: number) => `${count} more`;

/**
 * Overlapping row of faces with a count for the rest. A real list, so a screen
 * reader announces every name it shows and how many it did not — the overlap is
 * decoration and must not cost anyone the names.
 *
 * The ring around each face is the group's job, not the avatar's: it only exists
 * to cut the one behind it.
 */
export function AvatarGroup({
  people,
  label,
  maxVisible = 4,
  size = "md",
  radius = "full",
  tone = "auto",
  remainingLabel = defaultRemainingLabel,
  ringClassName = "ring-bg",
  className,
  ...props
}: AvatarGroupProps) {
  const shown = people.slice(0, maxVisible);
  const remaining = people.length - shown.length;

  return (
    <div data-slot="avatar-group" className={className} {...props}>
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        data-slot="avatar-group-list"
        role="list"
        aria-label={label}
        className="flex list-none items-center"
      >
        {shown.map((person, index) => (
          <li
            data-slot="avatar-group-item"
            key={`${person.name}-${index}`}
            className={cn("shrink-0", index > 0 && OVERLAPS[size])}
          >
            <Avatar
              name={person.name}
              src={person.src}
              alt={person.alt}
              size={size}
              radius={radius}
              tone={tone}
              className={cn("ring-2", ringClassName)}
            />
          </li>
        ))}

        {remaining > 0 && (
          <li
            data-slot="avatar-group-item"
            className={cn("shrink-0", OVERLAPS[size])}
          >
            <span
              data-slot="avatar-group-count"
              className={cn(
                "flex items-center justify-center bg-neutral-soft font-medium text-text ring-2",
                ringClassName,
                COUNT_SIZE[size],
                COUNT_TEXT[size],
                RADII[radius],
              )}
            >
              <span aria-hidden="true">+{remaining}</span>
              {/* A label, not just "+3": the count is information, and the plus
							    sign alone reads as punctuation. Hidden text, not aria-label,
							    which a role-less span may not carry. */}
              <span className="sr-only">{remainingLabel(remaining)}</span>
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}
