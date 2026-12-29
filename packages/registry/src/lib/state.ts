import { useState } from "react";

/** What `useControllableState` takes besides the controlled value. */
export interface ControllableStateOptions<Value> {
  /** The starting value when the caller doesn't pass one to control. */
  defaultValue: Value;
  /** Called with each new value, controlled or not, and only when it differs from the current one. */
  onValueChange?: (value: Value) => void;
}

/**
 * Holds a value the caller may control, for a component that takes `value`,
 * `defaultValue` and `onValueChange`. With `value` set, it reads that and only reports
 * changes; with `value` undefined, it keeps its own state, starting at `defaultValue`.
 */
export function useControllableState<Value>(
  value: Value | undefined,
  { defaultValue, onValueChange }: ControllableStateOptions<Value>,
): [Value, (next: Value) => void] {
  const [own, setOwn] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : own;

  const setValue = (next: Value) => {
    if (!isControlled) setOwn(next);
    /* Radix's useControllableState reports only a real change, so a repeat pick is quiet. */
    if (!Object.is(next, current)) onValueChange?.(next);
  };

  return [current, setValue];
}
