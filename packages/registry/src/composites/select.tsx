"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { Label } from "@/ui/base/label";
import { Spinner } from "@/ui/base/spinner";
import { useAnchoredPanel } from "@/lib/utils/anchor";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { useControllableState, useFormReset } from "@/lib/utils/state";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_HEIGHT_CLASSES,
  PANEL,
  TEXT_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_VARIANT_CLASSES,
  type SelectOption,
  type SelectOptionGroup,
  FIELD_END_ICON,
  FIELD_INVALID,
  FIELD_TEXT_CLASSES,
  OPTION_GROUP_DIVIDER,
  OPTION_GROUP_LABEL,
  POPOVER_RESET,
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

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the field. */
    "data-slot": "select-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "select-error",
  },
};

/** A value of `size`: the field's height, padding and text size together, from `xs` to `3xl`. */
export type SelectSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type SelectVariant = FieldVariant;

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
  /** A short note at the end of the label's row, such as "Optional". Screen readers read it as part of the field's description, never its name. It needs a `label`. */
  hint?: ReactNode;
  /** A description under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` and the danger border on the field. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Requires a choice before the form submits, and shows an asterisk after the label. A submit with nothing chosen shows the browser's message as the error. */
  required?: boolean;
  /** Shows that the options are still arriving: the chevron becomes a spinner, and the field stays focusable but won't open. */
  loading?: boolean;
  /** Sets the field's height, padding and text size together, on the same steps as Input and NativeSelect. */
  size?: SelectSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: SelectVariant;
  /** The tallest the list may get, as a CSS length. A longer list scrolls inside it. */
  maxHeight?: string;
  /** Submits the chosen value with a form under this name, through a hidden native `<select>`. */
  name?: string;
  /** The browser's autofill hint, as on a native select, such as `country` or `address-level1`. */
  autoComplete?: string;
}

/**
 * Select's props. Pass a visible `label`, an `aria-label` or an `id` your own Label points at: the type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type SelectProps = SelectBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label, such as a select in a toolbar. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as a select in a toolbar. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as a select in a toolbar. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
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
    className={`${FIELD_END_ICON} size-[1em] transition-transform duration-fast group-aria-expanded:-translate-y-1/2 group-aria-expanded:rotate-180`}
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
  hint,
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
  /* A Label placed outside has this id too, from the `htmlFor` that points here. */
  const listNameId = label || !ariaLabel ? labelId : undefined;
  const hintId = `${triggerId}-hint`;
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const mergedTriggerRef = useMergedRefs(triggerRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLSelectElement>(null);
  const typed = useRef({ query: "", at: 0 });

  const [current, setValue] = useControllableState<string | undefined>(value, {
    defaultValue,
    onValueChange: (next) => onValueChange?.(next ?? ""),
    resetWith: triggerRef,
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
  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsHint = Boolean(label && hint);
  const describedBy = joinIds(
    consumerDescribedBy,
    showsHint ? hintId : undefined,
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

  /* The browser puts the native select back to how it first rendered, which may not be the
     value now, and React leaves alone what it thinks hasn't changed. */
  useFormReset(triggerRef, () => {
    setInvalidMessage("");
    if (nativeRef.current) nativeRef.current.value = selected?.value ?? "";
  });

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
        form={form}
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
          FIELD_HEIGHT_CLASSES[size],
          FIELD_TEXT_CLASSES[size],
          /* After the size's own padding, which would win over it. */
          showClear ? "pe-16" : "pe-9",
          FIELD_VARIANT_CLASSES[variant],
          FIELD_INVALID,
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
          <Spinner className={`${FIELD_END_ICON} size-[1em]`} />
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
        aria-labelledby={open ? listNameId : undefined}
        aria-label={label ? undefined : ariaLabel}
        /* inset-auto clears the popover's own `inset: 0`: in right to left the leftover
           `right: 0` beats the placed `left`, pinning the list to the window's edge. */
        className={cn(
          `${POPOVER_RESET} overflow-y-auto p-1 rounded-md`,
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
              className={groupIndex > 0 ? OPTION_GROUP_DIVIDER : undefined}
            >
              <div
                id={groupId}
                /* The group's heading, which names it. */
                data-slot="select-group-label"
                className={cn(OPTION_GROUP_LABEL, OPTION_PADDING[size])}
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

  /* A box that came and went with the error would remount the field and drop its focus. */
  return (
    <div>
      {label && (
        /* Only disabled dims: a loading field is still in use, so its label keeps full contrast. */
        <span className={cn("mb-1.5 block", disabled && "opacity-50")}>
          <Label
            id={labelId}
            htmlFor={triggerId}
            size={size}
            required={required}
            hint={hint}
            hintId={hintId}
            /* A label presses its button, which would open the list; a native select only takes focus. */
            onClick={(event) => {
              event.preventDefault();
              triggerRef.current?.focus();
            }}
          >
            {label}
          </Label>
        </span>
      )}
      {field}
      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={shownError}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
    </div>
  );
}
