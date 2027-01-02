"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { Label } from "@/ui/base/label";
import { Spinner } from "@/ui/base/spinner";
import { Tag } from "@/ui/base/tag";
import { useAnchoredPanel } from "@/lib/utils/anchor";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_FRAME_VARIANT_CLASSES,
  PANEL,
  TEXT_CLASSES,
  type SelectOption,
  type SelectOptionGroup,
  type FieldVariant,
  type Size,
  BARE_INPUT,
  FIELD_END_ICON,
  FIELD_FRAME,
  OPTION_GROUP_DIVIDER,
  OPTION_GROUP_LABEL,
  POPOVER_RESET,
  DISABLED_BOX,
} from "@/lib/utils/scales";
import { useControllableState, useFormReset } from "@/lib/utils/state";
import {
  ListOption,
  OPTION_PADDING,
  flattenOptions,
  getOptionText,
  isOptionGroup,
  firstEnabledOption,
  lastEnabledOption,
  moveActiveOption,
  scrollOptionIntoView,
  type ListOptionSlots,
} from "@/ui/composites/listbox-shared";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the field. */
    "data-slot": "combobox-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "combobox-error",
  },
};

/** A value of `size`: the field's height and text, and the options', from `xs` to `3xl`. */
export type ComboboxSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type ComboboxVariant = FieldVariant;

/** The words Combobox shows and reads, so they can be in your app's language. */
export interface ComboboxLabels {
  /** Shown in the list when nothing matches what's typed. */
  empty: string;
  /** Shown in the list while `loading`. */
  loading: string;
  /** The option that adds what's typed, with `allowCustomValue`, such as `Add "indigo"`. */
  create: (text: string) => string;
  /** The first word of the accessible name of each tag's remove button, which ends with the tag's text. */
  remove: string;
  /** Read aloud, and never shown, when a chosen value is taken off, given its text, such as "Eleko removed". */
  removed: (text: string) => string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_COMBOBOX_LABELS: ComboboxLabels = {
  empty: "No matches",
  loading: "Loading…",
  create: (text) => `Add "${text}"`,
  remove: "Remove",
  removed: (text) => `${text} removed`,
};

/** Decides whether an option shows for the typed text. It isn't called while the field is empty. */
export type ComboboxFilter = (option: SelectOption, text: string) => boolean;

/* The slots of each option's parts, which the shared list draws. */
const OPTION_SLOTS: ListOptionSlots = {
  option: {
    /* One option in the list. */
    "data-slot": "combobox-option",
  },
  label: {
    /* The option's label. */
    "data-slot": "combobox-option-label",
  },
  description: {
    /* The option's second line, from its `description`. */
    "data-slot": "combobox-option-description",
  },
  indicator: {
    /* The box at the option's end that holds the check while chosen. */
    "data-slot": "combobox-option-indicator",
  },
};

/* The frame's least height, the field ladder's: it grows with rows of tags. */
const MIN_HEIGHTS: Record<ComboboxSize, string> = {
  xs: "min-h-7",
  sm: "min-h-8",
  md: "min-h-10",
  lg: "min-h-11",
  xl: "min-h-12",
  "2xl": "min-h-14",
  "3xl": "min-h-16",
};

/** The default filter: the option's text contains what's typed, ignoring case. Call it in a `filter` of your own to match more than the text. */
export const matchOptionText: ComboboxFilter = (option, text) =>
  getOptionText(option).toLocaleLowerCase().includes(text.toLocaleLowerCase());

/** One value at a time: a string, `""` for none. */
export interface ComboboxSingleProps {
  /** Off: the reader chooses one option, and the field shows its text. */
  multiple?: false;
  /** The chosen value, to control the field, or `""` for none. Pair it with `onValueChange`. */
  value?: string;
  /** The value chosen at first, when you don't pass `value`, and what a form reset returns to. */
  defaultValue?: string;
  /** Called with the chosen option's `value`, or `""` when the reader clears the field. */
  onValueChange?: (value: string) => void;
}

/** Several values at once, shown as tags before the text. */
export interface ComboboxMultipleProps {
  /** Lets the reader choose any number of options, each shown as a removable tag. */
  multiple: true;
  /** The chosen values, to control the field. Pair it with `onValueChange`. */
  value?: string[];
  /** The values chosen at first, when you don't pass `value`, and what a form reset returns to. */
  defaultValue?: string[];
  /** Called with the new list of chosen values, in the order they were chosen. */
  onValueChange?: (value: string[]) => void;
}

/** The props Combobox takes besides its name and choice, plus every `<input>` attribute it doesn't replace. */
export interface ComboboxBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "value" | "defaultValue" | "onChange" | "aria-label" | "type"
> {
  /** The options, in order. Put an option group in the array to list its options under a heading. */
  options: readonly (SelectOption | SelectOptionGroup)[];
  /** The typed text, to control it, such as to fetch results for it. Pair it with `onInputValueChange`. */
  inputValue?: string;
  /** Called with the field's text as the reader types, and when the field changes it, such as to fill in the chosen option. */
  onInputValueChange?: (text: string) => void;
  /**
   * Which options show for the typed text. Pass `false` when you filter them yourself,
   * such as on a server, and the list shows `options` as given.
   * @default matchOptionText
   */
  filter?: ComboboxFilter | false;
  /** Lets the reader add what they typed as a value of its own, through an "Add" option at the end of the list. */
  allowCustomValue?: boolean;
  /** Whether the list is open, to control it. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Called with `true` when the list opens and `false` when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** Shows that the options are arriving: a spinner in the field, and `labels.loading` in the list in place of the options. */
  loading?: boolean;
  /** A short note at the end of the label's row, such as "Optional". Screen readers read it as part of the field's description, never its name. It needs a `label`. */
  hint?: ReactNode;
  /** A description under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the field. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Submits the chosen value, or each one with `multiple`, with a form under this name, through hidden inputs. */
  name?: string;
  /** Sets the field's height and text, and the options', on the same steps as Input. */
  size?: ComboboxSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: ComboboxVariant;
  /** The tallest the list may get, as a CSS length. A longer list scrolls inside it. */
  maxHeight?: string;
  /** The words Combobox shows and reads, merged over `DEFAULT_COMBOBOX_LABELS`. */
  labels?: Partial<ComboboxLabels>;
}

/**
 * Combobox's props. Pass a visible `label`, an `aria-label`, or an `id` your own Label points at, and
 * `multiple` to choose several: the value is then a list of strings.
 */
export type ComboboxProps = ComboboxBaseProps &
  (ComboboxSingleProps | ComboboxMultipleProps) &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

function toList(value: string | string[] | undefined): string[] | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value;
  return value === "" ? [] : [value];
}

/** Keeps the options that pass `test`, dropping a group left with none. */
function filterOptions(
  options: readonly (SelectOption | SelectOptionGroup)[],
  test: (option: SelectOption) => boolean,
): (SelectOption | SelectOptionGroup)[] {
  return options.flatMap((option): (SelectOption | SelectOptionGroup)[] => {
    if (!isOptionGroup(option)) return test(option) ? [option] : [];
    const kept = option.options.filter(test);
    return kept.length > 0 ? [{ ...option, options: kept }] : [];
  });
}

/**
 * A text field that filters a list of options as the reader types, choosing one or, with
 * `multiple`, several shown as tags. It's the ARIA combobox pattern with list
 * autocomplete: focus stays in the field, the arrows move through the matches, Enter
 * chooses, and Escape closes. `allowCustomValue` adds what's typed, and `filter={false}`
 * with `onInputValueChange` takes results from a server.
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    hint,
    inputValue: inputValueProp,
    onInputValueChange,
    filter = matchOptionText,
    allowCustomValue = false,
    open: openProp,
    onOpenChange,
    loading = false,
    description,
    error,
    name,
    size = "md",
    variant = "outline",
    maxHeight = "16rem",
    labels,
    disabled,
    readOnly,
    required,
    placeholder,
    className,
    id,
    ref,
    "aria-label": ariaLabel,
    "aria-describedby": consumerDescribedBy,
    onKeyDown,
    onBlur,
    onFocus,
    multiple: _multiple,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    ...rest
  } = props;
  const multiple = props.multiple === true;
  const words = { ...DEFAULT_COMBOBOX_LABELS, ...labels };
  const autoId = useId();
  const inputId = id ?? autoId;
  const listId = `${inputId}-list`;
  const labelId = `${inputId}-label`;
  /* A Label placed outside has this id too, from the `htmlFor` that points here. */
  const listNameId = label || !ariaLabel ? labelId : undefined;
  const hintId = `${inputId}-hint`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  /* `error={true}` marks the field invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;

  const frameRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedInputRef = useMergedRefs(inputRef, ref);

  const all = flattenOptions(options);
  const textOf = (value: string) => {
    const option = all.find((item) => item.value === value);
    return option ? getOptionText(option) : value;
  };

  const [chosen, setChosen] = useControllableState<string[]>(
    toList(props.value),
    {
      defaultValue: toList(props.defaultValue) ?? [],
      onValueChange: (next) => {
        if (props.multiple === true) props.onValueChange?.(next);
        else props.onValueChange?.(next[0] ?? "");
      },
      resetWith: inputRef,
    },
  );
  const [text, setText] = useControllableState(inputValueProp, {
    defaultValue: multiple
      ? ""
      : chosen[0] === undefined
        ? ""
        : textOf(chosen[0]),
    onValueChange: onInputValueChange,
  });
  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: false,
    onValueChange: onOpenChange,
  });
  /* Whether the reader has typed since the list opened: only then does it narrow, so
     opening a filled field shows every option. */
  const [narrowing, setNarrowing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  /* What a screen reader hears when a tag goes: focus stays on the field, or comes back to it, and neither says so. */
  const [announcement, setAnnouncement] = useState("");

  const query = narrowing ? text.trim() : "";
  const narrow = (typed: string) =>
    filter === false || typed === ""
      ? [...options]
      : filterOptions(options, (option) => filter(option, typed));
  const shown = narrow(query);
  const hasExact = all.some(
    (item) =>
      getOptionText(item).toLocaleLowerCase() === query.toLocaleLowerCase(),
  );
  /* The "Add" option comes last, so Enter on a match still chooses the match. */
  const createOption: SelectOption | null =
    allowCustomValue && query !== "" && !hasExact && !chosen.includes(query)
      ? { value: query, label: words.create(query), textValue: query }
      : null;
  const items = [
    ...flattenOptions(shown),
    ...(createOption ? [createOption] : []),
  ];
  const active = items[activeIndex];

  const close = () => {
    setOpen(false);
    setNarrowing(false);
    setActiveIndex(-1);
  };

  useAnchoredPanel(frameRef, panelRef, {
    open,
    gap: 4,
    maxHeight,
    matchAnchorWidth: true,
  });
  useDismiss([frameRef, panelRef], { open, onDismiss: () => close() });
  useEffect(() => {
    if (open) scrollOptionIntoView(panelRef.current, activeIndex);
  }, [open, activeIndex]);

  const openList = () => {
    if (disabled || readOnly) return;
    setOpen(true);
  };

  /* Puts the text back to the choice, so a field that lost focus never shows a half-typed word. */
  const settleText = (values: string[]) => {
    const settled =
      multiple || values[0] === undefined ? "" : textOf(values[0]);
    if (settled !== text) setText(settled);
  };

  const [firstChosen] = useState(chosen);
  useFormReset(inputRef, () => {
    close();
    settleText(
      props.value === undefined
        ? (toList(props.defaultValue) ?? [])
        : firstChosen,
    );
  });

  const takeOff = (value: string) => {
    setChosen(chosen.filter((v) => v !== value));
    setAnnouncement(words.removed(textOf(value)));
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    if (!multiple) {
      if (chosen[0] !== item.value) setChosen([item.value]);
      settleText([item.value]);
      close();
      return;
    }
    /* Choosing a chosen option again takes it off, as a checkbox list would. */
    if (chosen.includes(item.value)) takeOff(item.value);
    else {
      setChosen([...chosen, item.value]);
      /* Emptied, so taking the same one off again is read again. */
      setAnnouncement("");
    }
    if (text !== "") setText("");
    setNarrowing(false);
    /* The list goes back to every option, where this one may sit at another place. */
    setActiveIndex(all.findIndex((option) => option.value === item.value));
  };

  const remove = (value: string) => {
    takeOff(value);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || readOnly) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openList();
        /* Alt+Down opens without moving, as the pattern asks. */
        if (!event.altKey) {
          const at = items.findIndex((item) => chosen.includes(item.value));
          setActiveIndex(
            at !== -1
              ? at
              : event.key === "ArrowUp"
                ? lastEnabledOption(items)
                : firstEnabledOption(items),
          );
        }
        return;
      }
      if (event.key === "ArrowUp" && event.altKey) {
        if (activeIndex !== -1) choose(activeIndex);
        else close();
        return;
      }
      const moved = moveActiveOption(items, activeIndex, event.key);
      if (moved !== null) setActiveIndex(moved);
      return;
    }
    if (open && (event.key === "PageDown" || event.key === "PageUp")) {
      event.preventDefault();
      const moved = moveActiveOption(items, activeIndex, event.key);
      if (moved !== null) setActiveIndex(moved);
      return;
    }
    switch (event.key) {
      case "Enter":
        if (open && active) {
          event.preventDefault();
          choose(activeIndex);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          close();
          settleText(chosen);
        } else if (!multiple && text !== "") {
          /* A second Escape clears the field, as the pattern suggests. */
          event.preventDefault();
          setText("");
          setChosen([]);
        }
        break;
      case "Backspace": {
        /* In an empty field, Backspace takes off the last tag. */
        const last = chosen[chosen.length - 1];
        if (multiple && text === "" && last !== undefined) {
          event.preventDefault();
          remove(last);
        }
        break;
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
        listId={listId}
        isActive={index === activeIndex}
        isSelected={chosen.includes(item.value)}
        size={size}
        slots={OPTION_SLOTS}
        onChoose={() => choose(index)}
        onHover={() => setActiveIndex(index)}
      />
    );
  };

  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsHint = Boolean(label && hint);
  const describedBy = joinIds(
    consumerDescribedBy,
    showsHint ? hintId : undefined,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  const status = loading
    ? words.loading
    : items.length === 0
      ? words.empty
      : null;

  return (
    <div className="flex flex-col">
      {label && (
        <span className={cn("mb-1.5 block", disabled && "opacity-50")}>
          <Label
            id={labelId}
            htmlFor={inputId}
            size={size}
            required={required}
            hint={hint}
            hintId={hintId}
          >
            {label}
          </Label>
        </span>
      )}
      <div
        ref={frameRef}
        /* The frame around the tags and the text, which draws the border and focus ring. */
        data-slot="combobox-frame"
        onMouseDown={(event) => {
          /* A press on the frame's padding focuses the text, as on a native field. */
          if (event.target === event.currentTarget) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
        className={cn(
          `${FIELD_FRAME} relative flex w-full flex-wrap items-center gap-1 ps-2 pe-9`,
          FIELD_FRAME_VARIANT_CLASSES[variant],
          multiple && chosen.length > 0 && "py-1",
          disabled && DISABLED_BOX,
          MIN_HEIGHTS[size],
        )}
      >
        {multiple &&
          chosen.map((value) => (
            <Tag
              key={value}
              /* One chosen value. */
              data-slot="combobox-tag"
              size={size === "xs" || size === "sm" ? "xs" : "sm"}
              variant="soft"
              tone="neutral"
              textValue={textOf(value)}
              removeLabel={words.remove}
              onRemove={disabled || readOnly ? undefined : () => remove(value)}
            >
              {textOf(value)}
            </Tag>
          ))}
        <input
          {...rest}
          ref={mergedInputRef}
          id={inputId}
          type="text"
          role="combobox"
          /* The text the reader types. It takes `className`. */
          data-slot="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && active ? `${listId}-${activeIndex}` : undefined
          }
          aria-label={label ? undefined : ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-busy={loading || undefined}
          disabled={disabled}
          readOnly={readOnly}
          /* With `multiple`, the field is filled once something is chosen, even with no text. */
          required={required && chosen.length === 0}
          placeholder={multiple && chosen.length > 0 ? undefined : placeholder}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setNarrowing(true);
            openList();
            const typed = event.target.value.trim();
            const matches = flattenOptions(narrow(typed));
            const first = firstEnabledOption(matches);
            /* With no match to choose, the "Add" option is next, if there is one. */
            setActiveIndex(
              typed === "" ? -1 : first !== -1 ? first : matches.length,
            );
          }}
          onFocus={onFocus}
          onClick={() => {
            if (!open) openList();
          }}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            onBlur?.(event);
            if (panelRef.current?.contains(event.relatedTarget)) return;
            close();
            setAnnouncement("");
            /* Emptying the text and leaving clears a single choice. */
            if (!multiple && text.trim() === "" && chosen.length > 0)
              setChosen([]);
            else settleText(chosen);
          }}
          className={cn(
            /* The frame draws the border and ring, so the input drops the field look. */
            `${BARE_INPUT} min-w-16 flex-1 px-1 py-0 focus:border-0`,
            TEXT_CLASSES[size],
            className,
          )}
        />
        <span className={`${FIELD_END_ICON} flex`}>
          {loading ? (
            <Spinner className="size-[1em]" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={cn(
                "size-[1em] transition-transform duration-fast",
                open && "rotate-180",
              )}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          )}
        </span>
      </div>

      {multiple && (
        <span
          /* The words read aloud when a chosen value is taken off, never shown. */
          data-slot="combobox-announcement"
          role="status"
          className="sr-only"
        >
          {announcement}
        </span>
      )}

      {/* popover puts the list in the top layer, so no ancestor's overflow can clip it. */}
      <div
        ref={panelRef}
        popover="manual"
        /* The panel under the field, in the top layer. */
        data-slot="combobox-panel"
        className={cn(
          `${POPOVER_RESET} overflow-y-auto rounded-md p-1`,
          PANEL,
          TEXT_CLASSES[size],
          !open && "hidden",
        )}
      >
        {status !== null && (
          <div
            /* The message shown while loading or when nothing matches. */
            data-slot="combobox-status"
            role="status"
            className={cn("text-muted", OPTION_PADDING[size])}
          >
            {status}
          </div>
        )}
        <div
          id={listId}
          role="listbox"
          /* The list of matching options. */
          data-slot="combobox-list"
          aria-labelledby={listNameId}
          aria-label={label ? undefined : ariaLabel}
          aria-multiselectable={multiple || undefined}
        >
          {!loading &&
            shown.map((option, groupIndex) => {
              if (!isOptionGroup(option)) return renderOption(option);
              const groupId = `${listId}-group-${groupIndex}`;
              return (
                <div
                  key={groupId}
                  role="group"
                  aria-labelledby={groupId}
                  /* A group of options under one heading. */
                  data-slot="combobox-group"
                  className={groupIndex > 0 ? OPTION_GROUP_DIVIDER : undefined}
                >
                  <div
                    id={groupId}
                    /* The group's heading, which names it. */
                    data-slot="combobox-group-label"
                    className={cn(OPTION_GROUP_LABEL, OPTION_PADDING[size])}
                  >
                    {option.label}
                  </div>
                  {option.options.map(renderOption)}
                </div>
              );
            })}
          {!loading && createOption && renderOption(createOption)}
        </div>
      </div>

      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={errorText}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
      {name !== undefined &&
        chosen.map((value) => (
          <input
            key={value}
            type="hidden"
            name={name}
            value={value}
            disabled={disabled}
          />
        ))}
    </div>
  );
}
