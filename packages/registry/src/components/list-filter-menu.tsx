"use client";

import { useId, useState } from "react";
import type { Ref } from "react";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { IconButton } from "@/ui/base/icon-button";
import { BusyWrap } from "@/ui/components/busy-shared";
import { Select } from "@/ui/components/select";
import { FieldGroup } from "@/ui/components/field-group";
import { Popover } from "@/ui/components/popover";
import { SegmentedControl } from "@/ui/components/segmented-control";
import { Tooltip } from "@/ui/components/tooltip";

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

export type ListFilterSortOrder = "asc" | "desc";

export interface ListFilterOption {
  value: string;
  label: string;
}

/** One value at a time, from a select. */
export interface ListFilterSingleGroup {
  /** Stable key, so a caller can tell which one changed. */
  key: string;
  label: string;
  multiple?: false;
  /** Every value the list can be narrowed to, the "all" sentinel included. */
  options: readonly ListFilterOption[];
  value: string;
  onValueChange: (value: string) => void;
}

/** Several values at once, from checkboxes; none checked means all. */
export interface ListFilterMultiGroup {
  key: string;
  label: string;
  multiple: true;
  options: readonly ListFilterOption[];
  values: readonly string[];
  onValueChange: (values: string[]) => void;
}

export type ListFilterGroup = ListFilterSingleGroup | ListFilterMultiGroup;

export interface ListFilterSort {
  options: readonly ListFilterOption[];
  sortBy: string;
  sortOrder: ListFilterSortOrder;
  onValueChange: (sortBy: string, sortOrder: ListFilterSortOrder) => void;
}

/** The button that opens the panel: an icon for the whole menu, or text naming what it holds. */
export type ListFilterMenuTrigger = "icon" | "text";

export interface ListFilterMenuProps {
  /** Every filter the list offers. A list with one passes one. */
  filters: readonly ListFilterGroup[];
  /** Leave it out for a list that has one fixed order. */
  sort?: ListFilterSort;
  /** Whether anything is narrowed or re-sorted, so clearing is worth doing. */
  isDirty?: boolean;
  /** Leave it out for a panel with nothing to clear, such as the sort alone. */
  onReset?: () => void;
  trigger?: ListFilterMenuTrigger;
  busy?: boolean;
  label?: string;
  appliedLabel?: string;
  sortByLabel?: string;
  orderLabel?: string;
  ascendingLabel?: string;
  descendingLabel?: string;
  resetLabel?: string;
  /** Lands on the trigger button. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A list's filters and sort in one panel behind a single button. It carries all
 * of them at every width: a wide toolbar repeats some for one-click reach, and
 * a control that vanishes from the panel at a breakpoint is one a reader has to
 * learn two places for.
 */
export function ListFilterMenu({
  filters,
  sort,
  isDirty = false,
  onReset,
  trigger = "icon",
  busy = false,
  label = sort ? "Filter and sort" : "Filter",
  appliedLabel = "filters applied",
  sortByLabel = "Sort by",
  orderLabel = "Order",
  ascendingLabel = "Ascending",
  descendingLabel = "Descending",
  resetLabel = "Clear filters",
  ref,
}: ListFilterMenuProps) {
  const controlName = useId();
  const [isOpen, setIsOpen] = useState(false);
  /* The applied filters are out of sight in the panel, so the name says so. */
  const triggerName = isDirty ? `${label}, ${appliedLabel}` : label;

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      label={label}
      /* A text trigger already shows the name; an icon trigger's panel needs it written. */
      showLabel={trigger === "icon"}
      align="end"
      size="md"
      trigger={
        trigger === "text" ? (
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
            {isDirty && (
              <span
                aria-hidden="true"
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
              {isDirty && (
                <span
                  aria-hidden="true"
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
        <BusyWrap busy={busy} busyLabel="" spinner={false}>
          <div
            data-slot="list-filter-menu-content"
            className="flex flex-col gap-4"
          >
            {filters.map((filter) =>
              filter.multiple ? (
                /* A fieldset, so each checkbox is announced with the filter it belongs to. */
                <FieldGroup key={filter.key} legend={filter.label} size="sm">
                  {filter.options.map((option) => (
                    <Checkbox
                      key={option.value}
                      label={option.label}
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
                </FieldGroup>
              ) : (
                <Select
                  key={filter.key}
                  label={filter.label}
                  size="sm"
                  options={[...filter.options]}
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
                    label={sortByLabel}
                    size="sm"
                    options={[...sort.options]}
                    value={sort.sortBy}
                    onValueChange={(value) =>
                      sort.onValueChange(value, sort.sortOrder)
                    }
                  />
                )}
                <SegmentedControl
                  label={orderLabel}
                  name={`${controlName}-order`}
                  size="sm"
                  fullWidth
                  options={[
                    { value: "asc", label: ascendingLabel },
                    { value: "desc", label: descendingLabel },
                  ]}
                  value={sort.sortOrder}
                  onValueChange={(value) =>
                    sort.onValueChange(
                      sort.sortBy,
                      value === "desc" ? "desc" : "asc",
                    )
                  }
                />
              </>
            )}
            {/* Always here, unavailable while nothing is applied, so it's found in the same
              place. aria-disabled, so pressing it keeps focus as it turns off (2.4.3). */}
            {onReset && (
              <Button
                size="sm"
                variant="ghost"
                tone="neutral"
                aria-disabled={!isDirty || undefined}
                onClick={() => {
                  if (isDirty) onReset();
                }}
                className="self-start"
              >
                {resetLabel}
              </Button>
            )}
          </div>
        </BusyWrap>
      )}
    </Popover>
  );
}
