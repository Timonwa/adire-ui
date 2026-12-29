"use client";

import { useId } from "react";
import type { ReactNode, Ref } from "react";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { IconButton } from "@/ui/base/icon-button";
import { BusyWrap } from "@/ui/composites/busy-shared";
import { Select } from "@/ui/composites/select";
import { Fieldset } from "@/ui/composites/fieldset";
import { Popover } from "@/ui/composites/popover";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import { Tooltip } from "@/ui/composites/tooltip";
import { formatCount } from "@/lib/utils/number";
import type { SelectOption, Sort } from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

export type { SelectOption, Sort };

/* Lucide `sliders-horizontal` — the control that narrows a list. */
const FILTER_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="21" x2="14" y1="4" y2="4" />
    <line x1="10" x2="3" y1="4" y2="4" />
    <line x1="21" x2="12" y1="12" y2="12" />
    <line x1="8" x2="3" y1="12" y2="12" />
    <line x1="21" x2="16" y1="20" y2="20" />
    <line x1="12" x2="3" y1="20" y2="20" />
    <line x1="14" x2="14" y1="2" y2="6" />
    <line x1="8" x2="8" y1="10" y2="14" />
    <line x1="16" x2="16" y1="18" y2="22" />
  </svg>
);

/** A filter that takes one value at a time, shown as a Select. */
export interface ListFilterSingleGroup {
  /** A stable key for the filter, used as its React key. */
  key: string;
  /** The filter's name, shown as the Select's label. */
  label: string;
  /** Leave it out, or pass `false`, for a filter that takes one value. */
  multiple?: false;
  /** Every value the list can be narrowed to, including the one that means "all", such as "Any status". */
  options: readonly SelectOption[];
  /** The selected value. */
  value: string;
  /** Called with the newly selected value. */
  onValueChange: (value: string) => void;
}

/** A filter that takes several values at once, shown as checkboxes; none checked means all. */
export interface ListFilterMultiGroup {
  /** A stable key for the filter, used as its React key. */
  key: string;
  /** The filter's name, shown as the legend of its checkboxes. */
  label: string;
  /** Marks the filter as taking several values. */
  multiple: true;
  /** The values the list can be narrowed to, one checkbox each. */
  options: readonly SelectOption[];
  /** The checked values. */
  values: readonly string[];
  /** Called with the new list of checked values. */
  onValueChange: (values: string[]) => void;
}

/** One filter in `filters`: a single-value or a multi-value filter. */
export type ListFilterGroup = ListFilterSingleGroup | ListFilterMultiGroup;

/** The sort controls: the fields to sort by, and the order. */
export interface ListFilterSort {
  /** The fields the list can be sorted by. With one, the panel shows only the order. */
  options: readonly SelectOption[];
  /** The field the list is sorted by and its direction, or `undefined` for the list's own order. */
  value: Sort | undefined;
  /** Called with the new sort whenever the field or the direction changes. */
  onValueChange: (value: Sort) => void;
}

/** The values of `triggerVariant`: `icon` for a filter icon with a tooltip, or `text` for a button showing `label`. */
export const LIST_FILTER_MENU_TRIGGER_VARIANTS = ["icon", "text"] as const;
/** A value of `triggerVariant`: the button that opens the panel. */
export type ListFilterMenuTriggerVariant =
  (typeof LIST_FILTER_MENU_TRIGGER_VARIANTS)[number];

/** ListFilterMenu's props. */
export interface ListFilterMenuProps {
  /** The filters the panel shows, in order. A list with one filter passes one. */
  filters: readonly ListFilterGroup[];
  /** The sort controls. Leave it out for a list with one fixed order. */
  sort?: ListFilterSort;
  /** Whether any filter or the sort is changed from its default. It adds a dot to the trigger, adds `labels.applied` to its name and turns on the clear button. */
  dirty?: boolean;
  /** Called when the reader presses the clear button. Leave it out for a panel with nothing to clear, such as the sort alone. */
  onClear?: () => void;
  /** The button that opens the panel: `icon` for a filter icon with a tooltip, or `text` for a button showing `label`. */
  triggerVariant?: ListFilterMenuTriggerVariant;
  /** Makes the panel's controls inert while your list fetches, without moving focus. */
  busy?: boolean;
  /**
   * Names the trigger and the panel.
   * @default "Filter and sort" with `sort`, or "Filter"
   */
  label?: string;
  /**
   * The panel's words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_LIST_FILTER_MENU_LABELS
   */
  labels?: Partial<ListFilterMenuLabels>;
  /** Whether the panel is open, to control it. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the panel starts open, when you don't pass `open`.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called with `true` when the panel opens and `false` when it closes, whether or not you pass `open`. */
  onOpenChange?: (open: boolean) => void;
  /** Classes for the panel, merged with its own. */
  className?: string;
  /** A ref to the trigger button. */
  ref?: Ref<HTMLButtonElement>;
}

/** ListFilterMenu's words: the trigger's applied note, the sort controls and the clear button. */
export interface ListFilterMenuLabels {
  /** Added to the trigger's name while `dirty`, such as "Filter, filters applied". */
  applied: string;
  /** The label of the sort field's Select. */
  sortBy: string;
  /** The label of the sort order control. */
  order: string;
  /** The ascending option's text. */
  ascending: string;
  /** The descending option's text. */
  descending: string;
  /** The clear button's text. */
  clear: string;
}

/** ListFilterMenu's English words, which `labels` replaces one by one. */
export const DEFAULT_LIST_FILTER_MENU_LABELS: ListFilterMenuLabels = {
  applied: "filters applied",
  sortBy: "Sort by",
  order: "Order",
  ascending: "Ascending",
  descending: "Descending",
  clear: "Clear filters",
};

/* An option's count beside its label, part of its name so a screen reader hears it too. */
function withCount(option: SelectOption): ReactNode {
  if (option.count === undefined) return option.label;
  return (
    <>
      {option.label}{" "}
      <span
        /* An option's count, from its `count`. */
        data-slot="list-filter-menu-count"
        className="text-muted tabular-nums"
      >
        ({formatCount(option.count)})
      </span>
    </>
  );
}

/**
 * A list's filters and sort in one panel behind a single button. It holds every
 * control at every width: a wide toolbar can repeat some for one-click reach, but a
 * control that leaves the panel at a breakpoint is one a reader has to learn two places for.
 */
export function ListFilterMenu({
  filters,
  sort,
  dirty = false,
  onClear,
  triggerVariant = "icon",
  busy = false,
  label = sort ? "Filter and sort" : "Filter",
  labels: labelOverrides,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  ref,
}: ListFilterMenuProps) {
  const labels = { ...DEFAULT_LIST_FILTER_MENU_LABELS, ...labelOverrides };
  const controlName = useId();
  const [isOpen, setIsOpen] = useControllableState(open, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });
  /* The applied filters are out of sight in the panel, so the name says so. */
  const triggerName = dirty ? `${label}, ${labels.applied}` : label;

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      label={label}
      className={className}
      /* A text trigger already shows the name; an icon trigger's panel needs it written. */
      showLabel={triggerVariant === "icon"}
      align="end"
      size="md"
      trigger={
        triggerVariant === "text" ? (
          /* The visible text starts the name, so a voice command can say it. */
          <Button
            ref={ref}
            variant="outline"
            tone="neutral"
            size="sm"
            aria-label={triggerName}
            className="relative"
          >
            {label}
            {dirty && (
              <span
                aria-hidden="true"
                /* The dot on the trigger while filters are applied. */
                data-slot="list-filter-menu-indicator"
                className="size-1.5 rounded-full bg-accent"
              />
            )}
          </Button>
        ) : (
          /* asLabel: the tip is the button's name, so it is not read out twice. */
          <Tooltip content={triggerName} asLabel>
            <IconButton
              ref={ref}
              label={triggerName}
              variant="outline"
              tone="neutral"
              size="sm"
              className="relative"
            >
              {FILTER_ICON}
              {dirty && (
                <span
                  aria-hidden="true"
                  /* The dot on the trigger while filters are applied. */
                  data-slot="list-filter-menu-indicator"
                  className="absolute end-1 top-1 size-1.5 rounded-full bg-accent"
                />
              )}
            </IconButton>
          </Tooltip>
        )
      }
    >
      {isOpen && (
        /* Inert while busy rather than each control disabled: a control disabled under
           focus drops it to the page (2.4.3), and BusyWrap holds it instead. Silent and
           without a spinner, since the list being refetched says it's waiting. */
        <BusyWrap
          /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
          data-slot="list-filter-menu-busy"
          busy={busy}
          busyLabel=""
          spinner={false}
        >
          <div
            /* The panel's column of filters, sort controls and clear button. */
            data-slot="list-filter-menu-content"
            className="flex flex-col gap-4"
          >
            {filters.map((filter) =>
              filter.multiple ? (
                /* A fieldset, so each checkbox is announced with the filter it belongs to. */
                <Fieldset key={filter.key} legend={filter.label} size="sm">
                  {filter.options.map((option) => (
                    <Checkbox
                      key={option.value}
                      label={withCount(option)}
                      size="sm"
                      checked={filter.values.includes(option.value)}
                      onChange={(event) =>
                        filter.onValueChange(
                          event.target.checked
                            ? [...filter.values, option.value]
                            : filter.values.filter(
                                (value) => value !== option.value,
                              ),
                        )
                      }
                    />
                  ))}
                </Fieldset>
              ) : (
                <Select
                  key={filter.key}
                  label={filter.label}
                  size="sm"
                  options={filter.options.map((option) => ({
                    ...option,
                    label: withCount(option),
                    /* Typing still matches the label, not the count after it. */
                    textValue:
                      option.textValue ??
                      (typeof option.label === "string"
                        ? option.label
                        : undefined),
                  }))}
                  value={filter.value}
                  onValueChange={filter.onValueChange}
                />
              ),
            )}
            {sort && (
              <>
                {/* A choice of one is no choice: only the order control remains. */}
                {sort.options.length > 1 && (
                  <Select
                    label={labels.sortBy}
                    size="sm"
                    options={[...sort.options]}
                    value={sort.value?.columnId ?? ""}
                    onValueChange={(value) =>
                      sort.onValueChange({
                        columnId: value,
                        direction: sort.value?.direction ?? "asc",
                      })
                    }
                  />
                )}
                <SegmentedControl
                  label={labels.order}
                  name={`${controlName}-order`}
                  size="sm"
                  fullWidth
                  options={[
                    { value: "asc", label: labels.ascending },
                    { value: "desc", label: labels.descending },
                  ]}
                  value={sort.value?.direction ?? "asc"}
                  onValueChange={(value) =>
                    sort.onValueChange({
                      columnId:
                        sort.value?.columnId ?? sort.options[0]?.value ?? "",
                      direction: value === "desc" ? "desc" : "asc",
                    })
                  }
                />
              </>
            )}
            {/* Always here, unavailable while nothing is applied, so it's found in the same
              place. aria-disabled, so pressing it keeps focus as it turns off (2.4.3). */}
            {onClear && (
              <Button
                size="sm"
                variant="ghost"
                tone="neutral"
                aria-disabled={!dirty || undefined}
                onClick={() => {
                  if (dirty) onClear();
                }}
                className="self-start"
              >
                {labels.clear}
              </Button>
            )}
          </div>
        </BusyWrap>
      )}
    </Popover>
  );
}
