"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/ui/base/button";
import { cn } from "@/lib/utils";
import { useInView, useReducedMotion, useSequence } from "@/lib/hooks";

const ITEMS = [
  { label: "Mark as collected", danger: false },
  { label: "Text the buyer", danger: false },
  { label: "Print the receipt", danger: false },
  { label: "Cancel the order", danger: true },
];

/* On arrival the demo presses each key itself and the menu follows; five steps keep it under
   the five seconds WCAG 2.2.2 allows motion without a pause. */
const DEMO = [
  { key: "ArrowDown", index: 1 },
  { key: "ArrowDown", index: 2 },
  { key: "ArrowUp", index: 1 },
  { key: "End", index: 3 },
  { key: "Home", index: 0 },
] as const;
const PRESS_MS = 350;
const RELEASE_MS = 450;

/* A key presses in while the demo or the reader presses it, so the legend answers. */
const KEY =
  "transition-[background-color,color,border-color,translate] duration-fast data-pressed:border-b data-pressed:border-accent data-pressed:bg-accent-soft data-pressed:text-accent-text motion-safe:data-pressed:translate-y-px";

/** A menu to try with the keys a real one answers to, and the stronger look high contrast brings. */
export function KeyboardDemo() {
  const [active, setActive] = useState(0);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const isReduced = useReducedMotion();
  const [isDriving, setIsDriving] = useState(false);
  const isInView = useInView(rootRef);
  // Two ticks a step, key down then key up, and a last one with nothing shown.
  const { step: tick, isDone } = useSequence({
    length: DEMO.length * 2 + 1,
    delay: (index) => (index % 2 === 0 ? PRESS_MS : RELEASE_MS),
    running: isInView && !isReduced && !isDriving,
  });
  const isPlaying = isInView && !isReduced && !isDriving && !isDone;
  const demoStep = isPlaying ? DEMO[Math.floor(tick / 2)] : undefined;
  const isDemoKeyDown = tick % 2 === 0;
  const shownPressed = demoStep
    ? isDemoKeyDown
      ? demoStep.key
      : null
    : pressed;

  const focus = (index: number) => {
    setActive(index);
    itemsRef.current[index]?.focus();
  };

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const last = ITEMS.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPressed(event.key);
    focus(next);
  }

  const keyProps = (key: string) => ({
    "data-pressed": shownPressed === key ? "" : undefined,
  });

  return (
    <div
      ref={rootRef}
      className="rounded-2xl border border-border bg-surface-raised p-6 shadow-3 sm:p-8"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-heading">Try the keyboard</p>
        <Button
          variant="outline"
          tone="neutral"
          size="xs"
          aria-pressed={isHighContrast}
          onClick={() => setIsHighContrast((current) => !current)}
          className={cn(
            "border-border font-normal text-muted",
            isHighContrast && "border-2 border-heading text-heading",
          )}
        >
          High contrast
        </Button>
      </div>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row">
        <ul
          role="menu"
          aria-label="Order A-1041"
          onKeyDown={onKeyDown}
          onFocus={() => setIsDriving(true)}
          onKeyUp={() => setPressed(null)}
          onBlur={(event) => {
            // Moving between items blurs one item for the next; only leaving the menu lets go.
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPressed(null);
            }
          }}
          className={cn(
            "w-full rounded-lg border border-border bg-bg p-1 text-sm sm:w-60",
            isHighContrast && "border-2 border-heading",
          )}
        >
          {ITEMS.map((item, index) => (
            <li
              key={item.label}
              ref={(element) => {
                itemsRef.current[index] = element;
              }}
              role="menuitem"
              tabIndex={index === active ? 0 : -1}
              onFocus={() => setActive(index)}
              data-demo={demoStep?.index === index ? "" : undefined}
              className={cn(
                "cursor-default rounded-md px-3 py-2 outline-none focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-border-focus data-demo:outline-2 data-demo:-outline-offset-2 data-demo:outline-solid data-demo:outline-border-focus",
                item.danger
                  ? "text-danger-text focus:bg-danger-soft data-demo:bg-danger-soft"
                  : "focus:bg-accent-soft focus:text-accent-text data-demo:bg-accent-soft data-demo:text-accent-text",
                isHighContrast &&
                  "text-heading focus:bg-heading focus:text-bg data-demo:bg-heading data-demo:text-bg",
              )}
            >
              {item.label}
            </li>
          ))}
        </ul>
        <div className="flex flex-col">
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-3">
              <dt className="flex gap-1">
                <kbd className={KEY} {...keyProps("ArrowUp")}>
                  ↑
                </kbd>
                <kbd className={KEY} {...keyProps("ArrowDown")}>
                  ↓
                </kbd>
              </dt>
              <dd className="text-muted">Move</dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="flex gap-1">
                <kbd className={cn(KEY, "px-2")} {...keyProps("Home")}>
                  Home
                </kbd>
                <kbd className={cn(KEY, "px-2")} {...keyProps("End")}>
                  End
                </kbd>
              </dt>
              <dd className="text-muted">First, last</dd>
            </div>
          </dl>
          <p className="mt-2 max-w-48 text-xs text-subtle">
            Click an item, then use the keys. Turn on high contrast to see the
            stronger borders and text every theme switches to.
          </p>
        </div>
      </div>
    </div>
  );
}
