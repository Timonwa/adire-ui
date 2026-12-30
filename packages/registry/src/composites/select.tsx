"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { Spinner } from "@/ui/base/spinner";
import { useAnchoredPanel } from "@/lib/utils/anchor";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { useControllableState } from "@/lib/utils/state";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_HEIGHT_CLASSES,
  PANEL,
  TEXT_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_VARIANT_CLASSES,
  type SelectOption,
  type SelectOptionGroup,
} from "@/lib/utils/scales";
import {
  ListOption,
  OPTION_PADDING,
  findTypedOption,
  firstEnabledOption,
  flattenOptions,
  getOptionText,
  isOptionGroup,
  isPrintableKey,
  jumpOption,
  lastEnabledOption,
  scrollOptionIntoView,
  stepOption,
  type ListOptionSlots,
} from "@/ui/composites/listbox-shared";

/** A value of `size`: the field's height, padding and text size together, from `xs` to `3xl`. */
export type SelectSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type SelectVariant = FieldVariant;

/* The field ladder NativeSelect and Input use, so form rows sit flush; `pe-9` leaves
   room for the chevron, which is positioned rather than laid out. */
const SIZES: Record<SelectSize, string> = {
  xs: `${FIELD_HEIGHT_CLASSES["xs"]} ps-2.5 text-xs`,
  sm: `${FIELD_HEIGHT_CLASSES["sm"]} ps-3 text-sm`,
  md: `${FIELD_HEIGHT_CLASSES["md"]} ps-3.5 text-control`,
  lg: `${FIELD_HEIGHT_CLASSES["lg"]} ps-4 text-base`,
  xl: `${FIELD_HEIGHT_CLASSES["xl"]} ps-4 text-base`,
  "2xl": `${FIELD_HEIGHT_CLASSES["2xl"]} ps-5 text-lg`,
  "3xl": `${FIELD_HEIGHT_CLASSES["3xl"]} ps-6 text-xl`,
};

/* The slots of each option's parts, which the shared list draws. */
const OPTION_SLOTS: ListOptionSlots = {
  option: {
    /* One option in the list. */
    "data-slot": "select-option",
  },
  label: {
    /* The option's label. */
    "data-slot": "select-option-label",
  },
  description: {
    /* The option's second line, from its `description`. */
    "data-slot": "select-option-description",
  },
  indicator: {
    /* The box at the option's end that holds the check for the chosen option. */
    "data-slot": "select-option-indicator",
  },
};

export type { SelectOption, SelectOptionGroup };

/** The props Select takes besides its name, plus every `<button>` attribute except `value`, `defaultValue`, `onChange` and `children`. */
export interface SelectBaseProps extends Omit<
  ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "aria-label"
> {
  /** The options in the list, in order. Put an option group in the array to list its options under a heading. */
  options: readonly (SelectOption | SelectOptionGroup)[];
  /** The chosen value, to control the field. Pair it with `onValueChange`. With no match, the field shows `placeholder`. */
  value?: string;
  /** The value chosen at first when you don't pass `value`, and what a form reset returns to. */
  defaultValue?: string;
  /** Called with an option's `value` when the reader chooses a different one, with `""` when the field is cleared, and with `defaultValue` when a form reset returns to it, whether or not you pass `value`. */
  onValueChange?: (value: string) => void;
  /** Whether the list is open, to control it. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the list starts open, when you don't pass `open`.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called with `true` when the list opens and `false` when it closes, whether or not you pass `open`. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Shows a button that clears the choice while something is chosen, for an optional field such as a filter.
   * @default false
   */
  clearable?: boolean;
  /**
   * The clear button's accessible name.
   * @default "Clear selection"
   */
  clearLabel?: string;
  /**
   * Shows the choice but won't open or change, and stays focusable so the value can still be read.
   * @default false
   */
  readOnly?: boolean;
  /** The text the field shows while nothing is chosen. */
  placeholder?: string;
  /** A hint under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the hint. It sets `aria-invalid` and the danger border on the field. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Requires a choice before the form submits, and shows an asterisk after the label. A submit with nothing chosen shows the browser's message as the error. */
  required?: boolean;
  /** Shows that the options are still arriving: the chevron becomes a spinner, and the field stays focusable but won't open. */
  loading?: boolean;
  /** Sets the field's height, padding and text size together, on the same steps as Input and NativeSelect. */
  size?: SelectSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: SelectVariant;
  /** The tallest the list may get, as a CSS length. A longer list scrolls inside it. */
  maxHeight?: string;
  /** Submits the chosen value with a form under this name, through a hidden native `<select>`. */
  name?: string;
  /** The browser's autofill hint, as on a native select, such as `country` or `address-level1`. */
  autoComplete?: string;
}

/**
 * Select's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type SelectProps = SelectBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label, such as a select in a toolbar. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as a select in a toolbar. */
        "aria-label": string;
      }
  );

const CHEVRON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    /* The chevron at the field's end. */
    data-slot="select-icon"
    /* At the logical end so it mirrors in RTL; it turns over while the list is open. */
    className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle transition-transform duration-fast group-aria-expanded:-translate-y-1/2 group-aria-expanded:rotate-180"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/**
 * Choose one value from a list drawn from the theme, as a form field: label,
 * description, error, `required` and the field height ladder, like NativeSelect,
 * with a list that looks the same on every system.
 *
 * The ARIA select-only combobox pattern: the field keeps focus and points at the
 * active option through `aria-activedescendant`. Down, Up, Enter, Space, Home and End
 * open the list on the chosen option; typing opens it on the first match. Inside, the
 * arrows move, Page Up and Page Down jump ten, Home and End jump to the ends, Enter,
 * Space and Alt+Up choose, Escape closes, and Tab chooses and moves on. A hidden native select carries `name`, `required`, autofill and form
 * reset, so it works in any form.
 */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  clearable = false,
  clearLabel = "Clear selection",
  readOnly = false,
  label,
  placeholder = "Select…",
  description,
  error,
  required,
  loading = false,
  size = "md",
  variant = "outline",
  maxHeight = "16rem",
  disabled,
  name,
  form,
  autoComplete,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-describedby": consumerDescribedBy,
  "aria-invalid": consumerInvalid,
  onClick: onTriggerClick,
  onKeyDown: onTriggerKeyDown,
  onBlur: onTriggerBlur,
  ref,
  ...props
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const panelId = `${triggerId}-list`;
  const labelId = `${triggerId}-label`;
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;
  const sizes = SIZES[size];

  const triggerRef = useRef<HTMLButtonElement>(null);
  const mergedTriggerRef = useMergedRefs(triggerRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLSelectElement>(null);
  const typed = useRef({ query: "", at: 0 });

  const [current, setValue] = useControllableState<string | undefined>(value, {
    defaultValue,
    onValueChange: (next) => onValueChange?.(next ?? ""),
  });
  /* The browser's own message when `required` stops a submit, shown as the field's error. */
  const [invalidMessage, setInvalidMessage] = useState("");

  const items = flattenOptions(options);
  const selectedIndex = items.findIndex((item) => item.value === current);
  const selected = items[selectedIndex];

  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));
  const active = items[activeIndex];

  /* `error={true}` marks the field invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const shownError: ReactNode = errorText ?? (invalidMessage || undefined);
  const isInvalid =
    Boolean(error) ||
    invalidMessage !== "" ||
    consumerInvalid === true ||
    consumerInvalid === "true";
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    shownError ? errorId : undefined,
  );

  /* Anchored in the top layer: the list is a popover, so it escapes any
	   overflow-hidden ancestor, and stays under the field while anything scrolls. */
  useAnchoredPanel(triggerRef, panelRef, {
    open,
    gap: 4,
    maxHeight,
    matchAnchorWidth: true,
  });

  /* The active option has to be in view for the keyboard to be any use. The list
	   scrolls itself: scrollIntoView would scroll the page under it too. */
  useEffect(() => {
    if (open) scrollOptionIntoView(panelRef.current, activeIndex);
  }, [open, activeIndex]);

  /* Safari doesn't focus a button on click, so the field may never blur: a press
     anywhere outside the field and its list closes it too. */
  useDismiss([triggerRef, panelRef], {
    open,
    onDismiss: () => setOpen(false),
  });

  /* A form reset puts the field back to where it started, as a native select does. */
  /* It reports the change too, so a controlled owner follows the reset. */
  const onFormReset = useEffectEvent(() => {
    setValue(defaultValue ?? "");
    setInvalidMessage("");
  });
  useEffect(() => {
    const owner = nativeRef.current?.form;
    if (!owner) return;
    const reset = () => onFormReset();
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, []);

  const hidePanel = () => {
    const panel = panelRef.current;
    if (panel && "hidePopover" in panel) panel.hidePopover();
  };

  const close = (restoreFocus = true) => {
    setOpen(false);
    hidePanel();
    if (restoreFocus) triggerRef.current?.focus();
  };

  const commit = (next: string) => {
    setValue(next);
    setInvalidMessage("");
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    commit(item.value);
    close();
  };

  const step = (from: number, direction: 1 | -1) =>
    stepOption(items, from, direction);
  const jump = (from: number, direction: 1 | -1) =>
    jumpOption(items, from, direction);
  const firstEnabled = () => firstEnabledOption(items);
  const lastEnabled = () => Math.max(lastEnabledOption(items), 0);

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const printable = isPrintableKey(event);
    if (!open) {
      if (loading || readOnly) return;
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openAt(selectedIndex >= 0 ? selectedIndex : firstEnabled());
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        openAt(event.key === "Home" ? firstEnabled() : lastEnabled());
      } else if (printable) {
        const match = findTypedOption(items, typed.current, event);
        if (match !== -1) openAt(match);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex(step(activeIndex, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        /* Alt+Up chooses and closes, as on a native select. */
        if (event.altKey) choose(activeIndex);
        else setActiveIndex(step(activeIndex, -1));
        break;
      case "PageDown":
        event.preventDefault();
        setActiveIndex(jump(activeIndex, 1));
        break;
      case "PageUp":
        event.preventDefault();
        setActiveIndex(jump(activeIndex, -1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(firstEnabled());
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(lastEnabled());
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab": {
        /* Tab chooses the active option and moves on, as the select-only combobox
           pattern does, rather than trapping focus in a chooser. */
        const item = items[activeIndex];
        if (item && !item.disabled) commit(item.value);
        close(false);
        break;
      }
      default: {
        if (!printable) return;
        const match = findTypedOption(items, typed.current, event);
        if (match !== -1) setActiveIndex(match);
      }
    }
  };

  const renderOption = (item: SelectOption) => {
    const index = items.indexOf(item);
    return (
      <ListOption
        key={item.value}
        option={item}
        index={index}
        listId={panelId}
        isActive={index === activeIndex}
        isSelected={item.value === current}
        size={size}
        slots={OPTION_SLOTS}
        onChoose={() => choose(index)}
        onHover={() => setActiveIndex(index)}
      />
    );
  };

  const showClear = clearable && selected && !disabled && !readOnly;

  const field = (
    <div className="relative">
      {(name !== undefined || required) && (
        /* The form's own control: it submits the value, takes autofill, enforces
				   `required` and resets with the form. Under the field, out of reach, so the
				   browser's validation points at the field. */
        <select
          ref={nativeRef}
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          value={current ?? ""}
          onChange={(event) => commit(event.target.value)}
          onInvalid={(event) => {
            event.preventDefault();
            setInvalidMessage(event.currentTarget.validationMessage);
            triggerRef.current?.focus();
          }}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
        >
          <option value="" />
          {items.map((item) => (
            <option
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              {getOptionText(item)}
            </option>
          ))}
        </select>
      )}
      <button
        ref={mergedTriggerRef}
        type="button"
        /* The field, a button with the combobox role. */
        data-slot="select"
        id={triggerId}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={panelId}
        aria-activedescendant={
          open && active ? `${panelId}-${activeIndex}` : undefined
        }
        aria-labelledby={label ? labelId : undefined}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        /* A form library may mark the field invalid with the attribute alone. */
        aria-invalid={isInvalid || undefined}
        aria-required={required || undefined}
        aria-readonly={readOnly || undefined}
        /* Stays focusable while loading: a disabled field vanishes from the tab
				   order and aria-busy on it is never announced. */
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        disabled={disabled}
        /* The caller's own handlers run first, then the list's, so neither replaces
				   the other. */
        onClick={(event) => {
          onTriggerClick?.(event);
          if (event.defaultPrevented || loading || readOnly) return;
          if (open) close(false);
          else openAt(selectedIndex >= 0 ? selectedIndex : firstEnabled());
        }}
        onKeyDown={(event) => {
          onTriggerKeyDown?.(event);
          if (!event.defaultPrevented) onKeyDown(event);
        }}
        onBlur={(event) => {
          onTriggerBlur?.(event);
          /* Clicking inside the list must not close it; anything else does. */
          if (!panelRef.current?.contains(event.relatedTarget)) {
            setOpen(false);
            hidePanel();
          }
        }}
        className={cn(
          "group relative flex w-full items-center text-start text-text",
          showClear ? "pe-16" : "pe-9",
          sizes,
          FIELD_VARIANT_CLASSES[variant],
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      >
        <span
          /* The chosen option's label, or the placeholder. */
          data-slot="select-value"
          className={cn("truncate", !selected && "text-muted")}
        >
          {selected ? selected.label : placeholder}
        </span>
        {loading ? (
          <Spinner className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
        ) : (
          CHEVRON
        )}
      </button>
      {showClear && (
        /* Beside the field, not inside it: a button can't hold another button. */
        <CloseButton
          label={clearLabel}
          size="xs"
          onClick={() => {
            commit("");
            triggerRef.current?.focus();
          }}
          className="absolute end-8 top-1/2 -translate-y-1/2"
        />
      )}

      {/* popover puts the list in the top layer, so no ancestor's overflow can clip
			    it and no z-index has to be negotiated. */}
      <div
        ref={panelRef}
        popover="manual"
        id={panelId}
        /* The list of options, in the top layer. */
        data-slot="select-list"
        role="listbox"
        /* Named only while shown: the label then names nothing but a disabled field,
           which is what exempts it from contrast (1.4.3). */
        aria-labelledby={label && open ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        /* inset-auto clears the popover's own `inset: 0`: in right to left the leftover
           `right: 0` beats the placed `left`, pinning the list to the window's edge. */
        className={cn(
          "absolute inset-auto m-0 overflow-y-auto p-1 rounded-md",
          PANEL,
          TEXT_CLASSES[size],
          !open && "hidden",
        )}
      >
        {options.map((option, groupIndex) => {
          if (!isOptionGroup(option)) return renderOption(option);
          const groupId = `${panelId}-group-${groupIndex}`;
          return (
            <div
              key={groupId}
              role="group"
              aria-labelledby={groupId}
              /* A group of options under one heading. */
              data-slot="select-group"
              /* A rule between groups, drawn rather than a separator element, which a listbox can't hold. */
              className={
                groupIndex > 0 ? "mt-1 border-t border-border pt-1" : undefined
              }
            >
              <div
                id={groupId}
                /* The group's heading, which names it. */
                data-slot="select-group-label"
                className={cn(
                  "font-medium text-muted text-xs",
                  OPTION_PADDING[size],
                )}
              >
                {option.label}
              </div>
              {option.options.map(renderOption)}
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!label && !description && !shownError) return field;

  return (
    <div>
      {label && (
        <span
          id={labelId}
          /* The visible label above the field. */
          data-slot="select-label"
          /* Not a <label>: a label element would click the hidden native select. The
					   field is named through aria-labelledby instead, and a click here focuses it. */
          onClick={() => triggerRef.current?.focus()}
          className={cn(
            "mb-1.5 block font-medium text-text",
            /* Only disabled dims: a loading field is still in use, so its label keeps full contrast. */
            disabled && "opacity-70",
            FIELD_LABEL_CLASSES[size],
          )}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          )}
        </span>
      )}
      {field}
      {description && (
        <span
          /* The hint under the field. */
          data-slot="select-description"
          id={descriptionId}
          className={cn("mt-1.5 block text-muted", FIELD_HELPER_CLASSES[size])}
        >
          {description}
        </span>
      )}
      {shownError && (
        <span
          /* The error message under the hint. */
          data-slot="select-error"
          id={errorId}
          /* Described, not live: a live error can be read twice, so focus moves here on submit. */
          className={cn(
            "mt-1.5 block text-danger-text",
            FIELD_HELPER_CLASSES[size],
          )}
        >
          {shownError}
        </span>
      )}
    </div>
  );
}
