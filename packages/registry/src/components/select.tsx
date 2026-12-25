"use client";

import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  /* Renamed: this component already has a `size` prop, and the collision is a
	   silent one — the prop shadows the middleware and it stops being callable. */
  size as fitInView,
} from "@floating-ui/dom";
import { isValidElement, useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import { FIELD_HEIGHT, PANEL, TEXT, type Size } from "@/lib/utils/scales";
import { Spinner } from "@/ui/base/spinner";

/** A value of `size`: the field's height, padding and text size together, from `xs` to `3xl`. */
export type SelectSize = Size;

/* The field ladder NativeSelect and Input use, so form rows sit flush; `pe-9` leaves
   room for the chevron, which is positioned rather than laid out. */
const SIZES: Record<
  SelectSize,
  { field: string; label: string; helper: string; option: string }
> = {
  xs: {
    field: `${FIELD_HEIGHT["xs"]} ps-2.5 text-xs`,
    label: "text-xs",
    helper: "text-2xs",
    option: "px-2.5 py-1",
  },
  sm: {
    field: `${FIELD_HEIGHT["sm"]} ps-3 text-sm`,
    label: "text-xs",
    helper: "text-xs",
    option: "px-3 py-1.5",
  },
  md: {
    field: `${FIELD_HEIGHT["md"]} ps-3.5 text-control`,
    label: "text-sm",
    helper: "text-xs",
    option: "px-3.5 py-2",
  },
  lg: {
    field: `${FIELD_HEIGHT["lg"]} ps-4 text-base`,
    label: "text-sm",
    helper: "text-sm",
    option: "px-4 py-2",
  },
  xl: {
    field: `${FIELD_HEIGHT["xl"]} ps-4 text-base`,
    label: "text-base",
    helper: "text-sm",
    option: "px-4 py-2.5",
  },
  "2xl": {
    field: `${FIELD_HEIGHT["2xl"]} ps-5 text-lg`,
    label: "text-lg",
    helper: "text-base",
    option: "px-5 py-3",
  },
  "3xl": {
    field: `${FIELD_HEIGHT["3xl"]} ps-6 text-xl`,
    label: "text-xl",
    helper: "text-lg",
    option: "px-6 py-3.5",
  },
};

/** One option in a Select's list. */
export interface SelectOption {
  /** The value `onValueChange` reports and a form submits. Unique within the list. */
  value: string;
  /** What the option shows, in the list and in the field once chosen. Typing a letter matches its text. */
  label: ReactNode;
  /** A second line under the label, saying what choosing this option means. */
  description?: ReactNode;
  /** Keeps the option in the list but stops it being chosen; the keyboard steps over it. */
  disabled?: boolean;
  /** An icon before the label in the list. Size it in `em` so it follows the text, and give it `aria-hidden`. */
  icon?: ReactNode;
}

/** Options under a heading, as `optgroup` groups them in a native select. */
export interface SelectOptionGroup {
  /** The group's heading, which also names the group for screen readers. */
  label: ReactNode;
  /** The options under the heading. */
  options: SelectOption[];
}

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
  /** Called with an option's `value` when the reader chooses it, whether or not you pass `value`. */
  onValueChange?: (value: string) => void;
  /** The text the field shows while nothing is chosen. */
  placeholder?: string;
  /** A hint under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the hint. It sets `aria-invalid` and the danger border on the field. */
  error?: ReactNode;
  /** Requires a choice before the form submits, and shows an asterisk after the label. A submit with nothing chosen shows the browser's message as the error. */
  required?: boolean;
  /** Shows that the options are still arriving: the chevron becomes a spinner, and the field stays focusable but won't open. */
  loading?: boolean;
  /** Sets the field's height, padding and text size together, on the same steps as Input and NativeSelect. */
  size?: SelectSize;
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

const CHECK = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[1em] shrink-0"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/* A label may be an element, so typeahead matches its text rather than "[object Object]". */
function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node))
    return getNodeText(node.props.children);
  if (typeof node === "object" && node !== null && Symbol.iterator in node)
    return Array.from(node, getNodeText).join("");
  return "";
}

function isGroup(
  option: SelectOption | SelectOptionGroup,
): option is SelectOptionGroup {
  return "options" in option;
}

/**
 * Choose one value from a list drawn from the theme, as a form field: label,
 * description, error, `required` and the field height ladder, like NativeSelect,
 * with a list that looks the same on every system.
 *
 * The ARIA select-only combobox pattern: the field keeps focus and points at the
 * active option through `aria-activedescendant`. Down, Up, Enter, Space, Home and End
 * open the list on the chosen option; typing opens it on the first match. Inside, the
 * arrows move, Home and End jump, Enter and Space choose, Escape closes and Tab closes
 * and moves on. A hidden native select carries `name`, `required`, autofill and form
 * reset, so it works in any form.
 */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder = "Select…",
  description,
  error,
  required,
  loading = false,
  size = "md",
  maxHeight = "16rem",
  disabled,
  name,
  form,
  autoComplete,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-describedby": consumerDescribedBy,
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

  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value === undefined ? ownValue : value;
  /* The browser's own message when `required` stops a submit, shown as the field's error. */
  const [invalidMessage, setInvalidMessage] = useState("");

  const items = options.flatMap((option) =>
    isGroup(option) ? option.options : [option],
  );
  const selectedIndex = items.findIndex((item) => item.value === current);
  const selected = items[selectedIndex];

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));
  const active = items[activeIndex];

  const shownError: ReactNode = error ?? invalidMessage;
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    consumerDescribedBy,
    description ? descriptionId : undefined,
    shownError ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;

  /* Anchored in the top layer: the list is a popover, so it escapes any
	   overflow-hidden ancestor, and Floating UI keeps it under the field while
	   anything scrolls or resizes. */
  useEffect(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!open || !trigger || !panel) return;

    /* Feature-checked: without the Popover API the list still shows, just not in the top layer. */
    if ("showPopover" in panel) panel.showPopover();
    const place = () => {
      void computePosition(trigger, panel, {
        placement: "bottom-start",
        middleware: [
          offset(4),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          fitInView({
            padding: 8,
            apply: ({ availableHeight, rects, elements }) => {
              elements.floating.style.maxHeight = `min(${maxHeight}, ${availableHeight}px)`;
              elements.floating.style.minWidth = `${rects.reference.width}px`;
            },
          }),
        ],
      }).then(({ x, y }) => {
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
      });
    };

    place();
    return autoUpdate(trigger, panel, place);
  }, [open, maxHeight]);

  /* The active option has to be in view for the keyboard to be any use. The list
	   scrolls itself: scrollIntoView would scroll the page under it too. */
  useEffect(() => {
    const panel = panelRef.current;
    const option = panel?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    if (!open || !panel || !option) return;
    const optionBottom = option.offsetTop + option.offsetHeight;
    if (option.offsetTop < panel.scrollTop) {
      panel.scrollTop = option.offsetTop;
    } else if (optionBottom > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = optionBottom - panel.clientHeight;
    }
  }, [open, activeIndex]);

  /* Safari doesn't focus a button on click, so the field may never blur: a press
     anywhere outside the field and its list closes it too. */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
      const panel = panelRef.current;
      if (panel && "hidePopover" in panel) panel.hidePopover();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  /* A form reset puts the field back to where it started, as a native select does. */
  useEffect(() => {
    const owner = nativeRef.current?.form;
    if (!owner) return;
    const reset = () => {
      setOwnValue(defaultValue);
      setInvalidMessage("");
    };
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [defaultValue]);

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
    setOwnValue(next);
    setInvalidMessage("");
    onValueChange?.(next);
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    commit(item.value);
    close();
  };

  const step = (from: number, direction: 1 | -1) => {
    for (let i = from + direction; i >= 0 && i < items.length; i += direction) {
      if (!items[i]?.disabled) return i;
    }
    return from;
  };

  const firstEnabled = () => items.findIndex((item) => !item.disabled);
  const lastEnabled = () => {
    for (let i = items.length - 1; i >= 0; i--)
      if (!items[i]?.disabled) return i;
    return 0;
  };

  /* Typeahead: printable keys find the next label that starts with what has been typed. */
  /* Timed by the key event's own timeStamp: Date.now() in a handler reads as impure to
     React's purity lint, and the event already carries the time. */
  const findTyped = (key: string, now: number) => {
    typed.current.query =
      now - typed.current.at > 700
        ? key.toLowerCase()
        : typed.current.query + key.toLowerCase();
    typed.current.at = now;
    return items.findIndex(
      (item) =>
        !item.disabled &&
        getNodeText(item.label).toLowerCase().startsWith(typed.current.query),
    );
  };

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const printable =
      event.key.length === 1 && !event.metaKey && !event.ctrlKey;
    if (!open) {
      if (loading) return;
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openAt(selectedIndex >= 0 ? selectedIndex : firstEnabled());
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        openAt(event.key === "Home" ? firstEnabled() : lastEnabled());
      } else if (printable) {
        const match = findTyped(event.key, event.timeStamp);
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
        setActiveIndex(step(activeIndex, -1));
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
      case "Tab":
        /* Tab closes and moves on, rather than trapping focus in a chooser. */
        close(false);
        break;
      default: {
        if (!printable) return;
        const match = findTyped(event.key, event.timeStamp);
        if (match !== -1) setActiveIndex(match);
      }
    }
  };

  const renderOption = (item: SelectOption) => {
    const index = items.indexOf(item);
    const isSelected = item.value === current;
    return (
      <div
        key={item.value}
        id={`${panelId}-${index}`}
        data-index={index}
        role="option"
        /* One option in the list. */
        data-slot="select-option"
        aria-selected={isSelected}
        aria-disabled={item.disabled || undefined}
        /* Pointer only: focus never leaves the field, so the list needs no tab stops
				   of its own. Focusable by script alone, and the field's keys still work if
				   assistive tech moves focus here. */
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => choose(index)}
        onMouseEnter={() => !item.disabled && setActiveIndex(index)}
        className={cn(
          /* In px, so the smallest step stays a 24px target at any density (2.5.8). */
          "flex min-h-[24px] cursor-pointer items-center gap-2 rounded-sm",
          sizes.option,
          /* The tint alone is under 3:1 on the list, and this is the keyboard's only
             focus indicator, so an inset ring in the focus color marks it too. */
          index === activeIndex &&
            !item.disabled &&
            "bg-neutral-soft outline-2 -outline-offset-2 outline-border-focus forced-colors:outline-[Highlight]",
          isSelected && "font-semibold text-accent-text",
          item.disabled && "cursor-not-allowed text-subtle",
        )}
      >
        {item.icon}
        <span className="flex min-w-0 flex-col">
          <span
            /* The option's label. */
            data-slot="select-option-label"
            className="truncate"
          >
            {item.label}
          </span>
          {item.description && (
            <span
              /* The option's second line, from its `description`. */
              data-slot="select-option-description"
              className="truncate text-muted text-xs"
            >
              {item.description}
            </span>
          )}
        </span>
        <span
          /* The box at the option's end that holds the check for the chosen option. */
          data-slot="select-option-indicator"
          className="ms-auto ps-2 text-accent-text"
        >
          {isSelected ? CHECK : null}
        </span>
      </div>
    );
  };

  const field = (
    <span className="relative block">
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
              {getNodeText(item.label)}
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
        aria-invalid={shownError ? true : undefined}
        aria-required={required || undefined}
        /* Stays focusable while loading: a disabled field vanishes from the tab
				   order and aria-busy on it is never announced. */
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        disabled={disabled}
        /* The caller's own handlers run first, then the list's, so neither replaces
				   the other. */
        onClick={(event) => {
          onTriggerClick?.(event);
          if (event.defaultPrevented || loading) return;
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
          "group relative flex w-full items-center pe-9 text-start text-text",
          sizes.field,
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
          TEXT[size],
          !open && "hidden",
        )}
      >
        {options.map((option, groupIndex) => {
          if (!isGroup(option)) return renderOption(option);
          const groupId = `${panelId}-group-${groupIndex}`;
          return (
            <div
              key={groupId}
              role="group"
              aria-labelledby={groupId}
              /* A group of options under one heading. */
              data-slot="select-group"
            >
              <div
                id={groupId}
                /* The group's heading, which names it. */
                data-slot="select-group-label"
                className={cn("font-medium text-muted text-xs", sizes.option)}
              >
                {option.label}
              </div>
              {option.options.map(renderOption)}
            </div>
          );
        })}
      </div>
    </span>
  );

  if (!label && !description && !shownError) return field;

  return (
    /* Only disabled dims: a loading field is still in use, so its label keeps full contrast. */
    <span className={cn("block", disabled && "opacity-70")}>
      {label && (
        <span
          id={labelId}
          /* The visible label above the field. */
          data-slot="select-label"
          /* Not a <label>: a label element would click the hidden native select. The
					   field is named through aria-labelledby instead, and a click here focuses it. */
          onClick={() => triggerRef.current?.focus()}
          className={cn("mb-1.5 block font-medium text-text", sizes.label)}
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
          className={cn("mt-1.5 block text-muted", sizes.helper)}
        >
          {description}
        </span>
      )}
      {shownError && (
        <span
          /* The error message under the hint. */
          data-slot="select-error"
          id={errorId}
          /* An error that appears after submit must announce itself. */
          role="alert"
          className={cn("mt-1.5 block text-danger-text", sizes.helper)}
        >
          {shownError}
        </span>
      )}
    </span>
  );
}
