import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { RADIUS_CLASSES } from "@/lib/utils/scales";
import {
  Avatar,
  type AvatarPickedTone,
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

/** One person in `people`. */
export interface AvatarGroupPerson {
  /** The person's name. It gives the initials, the color when `tone` is `auto`, and the accessible name. */
  name: string;
  /** The photo's URL. The initials show without one, or when it fails to load. */
  src?: string | null;
  /** The photo's alt text, defaulting to `name`. */
  alt?: string;
}

/** AvatarGroup's props, plus a `<div>`'s attributes. */
export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** The people to show, in order. Anyone past `maxVisible` is counted rather than shown. */
  people: AvatarGroupPerson[];
  /** The list's accessible name, such as "Attendees" or "Reviewers". */
  label: string;
  /** How many faces to show. Anyone past it is counted in a circle after the last face. Below 0, it shows none. */
  maxVisible?: number;
  /** How many people there are in all, when `people` holds only some of them, such as the first page from your server. The count covers everyone not shown. */
  total?: number;
  /** Adds the hidden people's names to the count: as a tooltip on hover, and in the words screen readers hear. Only names in `people` can be listed. */
  showRemainingNames?: boolean;
  /** Sets each face's diameter, the count's size and the overlap together. */
  size?: AvatarSize;
  /** The corners of each face and the count. Defaults to `full`, a circle. */
  radius?: AvatarRadius;
  /** The color behind initials. `auto` picks one from each name, so a person keeps the same color everywhere. */
  tone?: AvatarTone;
  /**
   * The tones `tone="auto"` picks from for each face.
   * @default Every tone but auto
   */
  allowedTones?: readonly AvatarPickedTone[];
  /**
   * Returns the words a screen reader hears for the count, in place of the visible "+3".
   * @default (count) => `${count} more`
   */
  remainingLabel?: (count: number) => string;
  /**
   * The ring color around each face and the count, which cuts each one out of the one
   * behind it. Match it to the surface the group sits on, such as `ring-card-bg` on a card.
   */
  ringClassName?: string;
}

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const defaultRemainingLabel = (count: number) => `${count} more`;

/**
 * A row of overlapping faces, with a count for anyone not shown. It renders a list,
 * so a screen reader reads every name it shows and the count in words.
 */
export function AvatarGroup({
  people,
  label,
  maxVisible = 4,
  total,
  showRemainingNames = false,
  allowedTones,
  size = "md",
  radius = "full",
  tone = "auto",
  remainingLabel = defaultRemainingLabel,
  ringClassName = "ring-bg",
  className,
  ...props
}: AvatarGroupProps) {
  /* A negative or fractional limit would slice from the end or round oddly. */
  const visibleCount = Math.max(0, Math.floor(maxVisible));
  const shown = people.slice(0, visibleCount);
  const remaining = Math.max(total ?? 0, people.length) - shown.length;
  const remainingNames = showRemainingNames
    ? people
        .slice(visibleCount)
        .map((person) => person.name)
        .join(", ")
    : "";

  return (
    <div
      /* The box holding the list. */
      data-slot="avatar-group"
      className={className}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        /* The list, named by `label`. */
        data-slot="avatar-group-list"
        role="list"
        aria-label={label}
        className="flex list-none items-center"
      >
        {shown.map((person, index) => (
          <li
            /* One list item, holding a face or the count. */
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
              allowedTones={allowedTones}
              className={cn("ring-2", ringClassName)}
            />
          </li>
        ))}

        {remaining > 0 && (
          <li
            /* One list item, holding a face or the count. */
            data-slot="avatar-group-item"
            className={cn("shrink-0", OVERLAPS[size])}
          >
            <span
              /* The circle showing how many people aren't shown. */
              data-slot="avatar-group-count"
              title={remainingNames || undefined}
              className={cn(
                "flex items-center justify-center bg-neutral-soft font-medium text-text ring-2",
                ringClassName,
                COUNT_SIZE[size],
                COUNT_TEXT[size],
                RADIUS_CLASSES[radius],
              )}
            >
              <span aria-hidden="true">+{remaining}</span>
              {/* A label, not just "+3": the count is information, and the plus
							    sign alone reads as punctuation. Hidden text, not aria-label,
							    which a role-less span may not carry. */}
              <span className="sr-only">
                {remainingNames
                  ? `${remainingLabel(remaining)}: ${remainingNames}`
                  : remainingLabel(remaining)}
              </span>
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}
