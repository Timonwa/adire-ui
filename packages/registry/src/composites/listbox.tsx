"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_LABEL_CLASSES,
  FIELD_VARIANT_CLASSES,
  TEXT_CLASSES,
  type SelectOption,
  type SelectOptionGroup,
  type FieldVariant,
  type Size,
  FIELD_FOCUS,
  FIELD_INVALID,
  FIELD_LABEL,
  OPTION_GROUP_DIVIDER,
  OPTION_GROUP_LABEL,
  DISABLED_BOX,
} from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { useMergedRefs } from "@/lib/utils/refs";
import { useControllableState } from "@/lib/utils/state";
import {
  ListOption,
  OPTION_PADDING,
  findTypedOption,
  firstEnabledOption,
  flattenOptions,
  isOptionGroup,
  isPrintableKey,
  moveActiveOption,
  scrollOptionIntoView,
  type ListOptionSlots,
} from "@/ui/composites/listbox-shared";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the list. */
    "data-slot": "listbox-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "listbox-error",
  },
};

/** A value of `size`: the options' padding and text, from `xs` to `3xl`. */
export type ListboxSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type ListboxVariant = FieldVariant;

/* The slots of each option's parts, which the shared list draws. */
const OPTION_SLOTS: ListOptionSlots = {
  option: {
    /* One option in the list. */
    "data-slot": "listbox-option",
  },
  label: {
    /* The option's label. */
    "data-slot": "listbox-option-label",
  },
  description: {
    /* The option's second line, from its `description`. */
    "data-slot": "listbox-option-description",
  },
  indicator: {
    /* The box at the option's end that holds the check while chosen. */
    "data-slot": "listbox-option-indicator",
  },
};

/** One value at a time: a string, `""` for none. */
export interface ListboxSingleProps {
  /** Off: the reader chooses one option. */
  multiple?: false;
  /** The chosen value, to control the list, or `""` for none. Pair it with `onValueChange`. */
  value?: string;
  /** The value chosen at first, when you don't pass `value`, and what a form reset returns to. */
  defaultValue?: string;
  /** Called with the chosen option's `value` when the reader chooses a different one. */
  onValueChange?: (value: string) => void;
}

/** Several values at once: a list of strings, in the options' order. */
export interface ListboxMultipleProps {
  /** Lets the reader choose any number of options. */
  multiple: true;
  /** The chosen values, to control the list. Pair it with `onValueChange`. */
  value?: string[];
  /** The values chosen at first, when you don't pass `value`, and what a form reset returns to. */
  defaultValue?: string[];
  /** Called with the new list of chosen values, in the options' order. */
  onValueChange?: (value: string[]) => void;
}

/** The props Listbox takes besides its name and choice, plus every `<div>` attribute. */
export interface ListboxBaseProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue" | "aria-label"
> {
  /** The options, in order. Put an option group in the array to list its options under a heading. */
  options: readonly (SelectOption | SelectOptionGroup)[];
  /** A description under the list. Screen readers read it with the list, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the list. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Submits each chosen value with a form under this name, through hidden inputs. */
  name?: string;
  /** Turns the list off: it leaves the Tab order and nothing can be chosen. */
  disabled?: boolean;
  /** Sets the options' padding and text. */
  size?: ListboxSize;
  /** How the list is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: ListboxVariant;
  /** The tallest the list may get, as a CSS length. A longer list scrolls inside it. */
  maxHeight?: string;
}

/**
 * Listbox's props. Pass a visible `label`, an `aria-label`, or an `aria-labelledby`, and
 * `multiple` to choose several: the value is then a list of strings.
 */
export type ListboxProps = ListboxBaseProps &
  (ListboxSingleProps | ListboxMultipleProps) &
  (
    | {
        /** The visible label above the list. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The list's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the list. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The list's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the list. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The list's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The `id` of a Label you place yourself, which then names the list. */
        "aria-labelledby": string;
      }
  );

function toList(value: string | string[] | undefined): string[] | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value;
  return value === "" ? [] : [value];
}

/**
 * A list of options shown in place, where the reader chooses one or several, such as the
 * markets a cloth ships to. It follows the ARIA listbox pattern: one Tab stop, the arrows and
 * typing move through the options, and Space or Enter chooses. The chosen values submit
 * with a form through hidden inputs.
 */
export function Listbox(props: ListboxProps) {
  const {
    options,
    label,
    description,
    error,
    name,
    disabled = false,
    size = "md",
    variant = "outline",
    maxHeight = "16rem",
    className,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": consumerDescribedBy,
    onKeyDown,
    onFocus,
    ref,
    multiple: _multiple,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    ...rest
  } = props;
  const multiple = props.multiple === true;
  const autoId = useId();
  const listId = id ?? autoId;
  const labelId = `${listId}-label`;
  const descriptionId = `${listId}-description`;
  const errorId = `${listId}-error`;
  /* `error={true}` marks the list invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const listRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(listRef, ref);
  const typed = useRef({ query: "", at: 0 });

  const items = flattenOptions(options);
  const [chosen, setChosen] = useControllableState<string[]>(
    toList(props.value),
    {
      defaultValue: toList(props.defaultValue) ?? [],
      onValueChange: (next) => {
        if (props.multiple === true) props.onValueChange?.(next);
        else props.onValueChange?.(next[0] ?? "");
      },
      resetWith: listRef,
    },
  );
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    scrollOptionIntoView(listRef.current, activeIndex);
  }, [activeIndex]);

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled || disabled) return;
    setActiveIndex(index);
    if (!multiple) {
      if (chosen[0] !== item.value) setChosen([item.value]);
      return;
    }
    const next = new Set(chosen);
    if (next.has(item.value)) next.delete(item.value);
    else next.add(item.value);
    /* Reported in the options' order, whatever order the reader chose them in. */
    setChosen(items.map((option) => option.value).filter((v) => next.has(v)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    const moved = moveActiveOption(items, activeIndex, event.key);
    if (moved !== null) {
      event.preventDefault();
      setActiveIndex(moved);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      choose(activeIndex);
    } else if (isPrintableKey(event)) {
      const match = findTypedOption(items, typed.current, event);
      if (match !== -1) setActiveIndex(match);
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

  const active = items[activeIndex];

  return (
    <div className={cn("flex flex-col", disabled && DISABLED_BOX)}>
      {label && (
        <span
          id={labelId}
          /* The visible label above the list. */
          data-slot="listbox-label"
          className={cn(FIELD_LABEL, FIELD_LABEL_CLASSES[size])}
        >
          {label}
        </span>
      )}
      <div
        {...rest}
        ref={mergedRef}
        id={listId}
        role="listbox"
        /* The list of options, the one Tab stop. It takes `className`. */
        data-slot="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-multiselectable={multiple || undefined}
        aria-labelledby={label ? labelId : ariaLabelledBy}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={joinIds(
          consumerDescribedBy,
          description ? descriptionId : undefined,
          errorText ? errorId : undefined,
        )}
        aria-invalid={error ? true : undefined}
        aria-disabled={disabled || undefined}
        aria-activedescendant={active ? `${listId}-${activeIndex}` : undefined}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          onFocus?.(event);
          /* Focus lands on the first chosen option, or the first one. */
          if (activeIndex === -1) {
            const first = items.findIndex((item) =>
              chosen.includes(item.value),
            );
            setActiveIndex(first !== -1 ? first : firstEnabledOption(items));
          }
        }}
        style={{ maxHeight, ...rest.style }}
        className={cn(
          "overflow-y-auto rounded-md border p-1",
          FIELD_VARIANT_CLASSES[variant],
          FIELD_FOCUS,
          FIELD_INVALID,
          TEXT_CLASSES[size],
          className,
        )}
      >
        {options.map((option, groupIndex) => {
          if (!isOptionGroup(option)) return renderOption(option);
          const groupId = `${listId}-group-${groupIndex}`;
          return (
            <div
              key={groupId}
              role="group"
              aria-labelledby={groupId}
              /* A group of options under one heading. */
              data-slot="listbox-group"
              className={groupIndex > 0 ? OPTION_GROUP_DIVIDER : undefined}
            >
              <div
                id={groupId}
                /* The group's heading, which names it. */
                data-slot="listbox-group-label"
                className={cn(OPTION_GROUP_LABEL, OPTION_PADDING[size])}
              >
                {option.label}
              </div>
              {option.options.map(renderOption)}
            </div>
          );
        })}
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
        chosen.map((chosenValue) => (
          <input
            key={chosenValue}
            type="hidden"
            name={name}
            value={chosenValue}
            disabled={disabled}
          />
        ))}
    </div>
  );
}
