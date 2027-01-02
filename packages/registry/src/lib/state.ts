import { useEffect, useEffectEvent, useState, type RefObject } from "react";

/** What `useControllableState` takes besides the controlled value. */
export interface ControllableStateOptions<Value> {
  /** The starting value when the caller doesn't pass one to control. */
  defaultValue: Value;
  /** Called with each new value, controlled or not, and only when it differs from the current one. */
  onValueChange?: (value: Value) => void;
  /**
   * An element of the field. When the form holding it is reset, the value goes back to
   * where it started: `defaultValue`, or the first `value` when the caller controls it.
   */
  resetWith?: RefObject<Element | null>;
}

/* The form an element belongs to: a native field may name one elsewhere on the page. */
function getForm(element: Element): HTMLFormElement | null {
  if ("form" in element && element.form instanceof HTMLFormElement)
    return element.form;
  return element.closest("form");
}

/**
 * Runs `onReset` when the form holding `ref`'s element is reset, just after the browser
 * has put its own fields back, so a field that keeps state of its own can follow them.
 * A reset that your code cancels with `preventDefault` doesn't run it.
 */
export function useFormReset(
  ref: RefObject<Element | null> | undefined,
  onReset: () => void,
) {
  const afterReset = useEffectEvent(onReset);
  const handleReset = useEffectEvent((event: Event) => {
    const element = ref?.current;
    if (!element || event.defaultPrevented) return;
    if (event.target !== getForm(element)) return;
    /* The event comes before the browser's own reset, which would undo a change made now. */
    setTimeout(() => {
      if (ref?.current) afterReset();
    });
  });
  /* Heard from the top of the page, after your own handlers have had the chance to cancel it. */
  useEffect(() => {
    if (!ref) return;
    const root = ref.current?.getRootNode() ?? document;
    const listener = (event: Event) => handleReset(event);
    root.addEventListener("reset", listener);
    return () => root.removeEventListener("reset", listener);
  }, [ref]);
}

/**
 * Keeps a native checkbox or radio showing the `checked` your app holds when its form is
 * reset. With `checked` undefined, the browser resets the field as usual.
 */
export function useCheckedAfterReset(
  ref: RefObject<HTMLInputElement | null>,
  checked: boolean | undefined,
) {
  /* The browser puts the field back to how it first rendered, and React leaves alone what
     it thinks hasn't changed. */
  useFormReset(ref, () => {
    if (ref.current && checked !== undefined) ref.current.checked = checked;
  });
}

/** What `useRangeMessage` takes besides the field: the props its message depends on. */
export interface RangeMessageOptions {
  /** The value, when the caller controls it. */
  value?: string;
  /** The field's lowest value. */
  min?: string;
  /** The field's highest value. */
  max?: string;
}

/** What `useRangeMessage` returns. */
export interface RangeMessage {
  /** The browser's own message, in the reader's language, or `undefined` while the value is in range. */
  rangeMessage: string | undefined;
  /** Reads the field again. Call it when the reader leaves the field and when the form is sent. */
  checkRange: () => void;
}

/**
 * The browser's message for a native field whose value is outside its `min` and `max`, for
 * a field whose picker still offers those values. It clears when the value or the range
 * changes from outside, and when the form is reset.
 */
export function useRangeMessage(
  ref: RefObject<HTMLInputElement | null>,
  { value, min, max }: RangeMessageOptions = {},
): RangeMessage {
  const [found, setFound] = useState<
    RangeMessageOptions & { message: string }
  >();
  useFormReset(ref, () => setFound(undefined));

  const checkRange = () => {
    const field = ref.current;
    if (!field) return;
    const { rangeUnderflow, rangeOverflow } = field.validity;
    const isOutside = field.willValidate && (rangeUnderflow || rangeOverflow);
    setFound(
      isOutside
        ? {
            message: field.validationMessage,
            value: value === undefined ? undefined : field.value,
            min,
            max,
          }
        : undefined,
    );
  };

  /* Found for another value or range, so it may no longer be true. */
  const isStale =
    found?.value !== value || found?.min !== min || found?.max !== max;
  return { rangeMessage: isStale ? undefined : found?.message, checkRange };
}

/* A fresh list with the same items is the same value, so a reset that changes nothing stays quiet. */
function isSameValue(one: unknown, two: unknown): boolean {
  if (Array.isArray(one) && Array.isArray(two))
    return (
      one.length === two.length &&
      one.every((item, index) => Object.is(item, two[index]))
    );
  return Object.is(one, two);
}

/**
 * Holds a value the caller may control, for a component that takes `value`,
 * `defaultValue`, and `onValueChange`. With `value` set, it reads that and only reports
 * changes; with `value` undefined, it keeps its own state, starting at `defaultValue`.
 * With `resetWith`, it goes back to where it started when its form is reset.
 */
export function useControllableState<Value>(
  value: Value | undefined,
  { defaultValue, onValueChange, resetWith }: ControllableStateOptions<Value>,
): [Value, (next: Value) => void] {
  const [own, setOwn] = useState(defaultValue);
  const [firstValue] = useState(value);
  const isControlled = value !== undefined;
  const current = isControlled ? value : own;

  const setValue = (next: Value) => {
    if (!isControlled) setOwn(next);
    /* Radix's useControllableState reports only a real change, so a repeat pick is quiet. */
    if (!Object.is(next, current)) onValueChange?.(next);
  };

  useFormReset(resetWith, () => {
    const start = isControlled ? (firstValue ?? defaultValue) : defaultValue;
    if (!isSameValue(start, current)) setValue(start);
  });

  return [current, setValue];
}
