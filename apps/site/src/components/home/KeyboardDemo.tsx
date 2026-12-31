"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/ui/base/button";
import { DescriptionList } from "@/ui/base/description-list";
import { Kbd } from "@/ui/base/kbd";
import { useThemeMode } from "@/ui/base/theme-mode-provider";
import { Card, CardTitle } from "@/ui/composites/card";
import { Menu, type MenuItem } from "@/ui/composites/menu";
import { useInView, useReducedMotion, useSequence } from "@/lib/hooks";
import { readHighContrastColors } from "@/lib/utils";

const ITEMS: MenuItem[] = [
  { id: "collected", label: "Mark as collected" },
  { id: "text", label: "Text the buyer" },
  { id: "print", label: "Print the receipt" },
  { id: "cancel", label: "Cancel the order", tone: "danger" },
];

const KEYS: {
  action: string;
  keys: { key: string; symbol: string; label?: string }[];
}[] = [
  { action: "Open or choose", keys: [{ key: "Enter", symbol: "Enter" }] },
  {
    action: "Move",
    keys: [
      { key: "ArrowUp", symbol: "↑", label: "Up arrow" },
      { key: "ArrowDown", symbol: "↓", label: "Down arrow" },
    ],
  },
  {
    action: "First, last",
    keys: [
      { key: "Home", symbol: "Home" },
      { key: "End", symbol: "End" },
    ],
  },
  {
    action: "Close",
    keys: [{ key: "Escape", symbol: "Esc", label: "Escape" }],
  },
];

/* On arrival the demo presses each key itself and the menu follows, with `item` null for closed.
   Six steps keep it under the five seconds WCAG 2.2.2 allows motion without a pause. */
const DEMO = [
  { key: "Enter", item: 0 },
  { key: "ArrowDown", item: 1 },
  { key: "ArrowDown", item: 2 },
  { key: "End", item: 3 },
  { key: "Home", item: 0 },
  { key: "Escape", item: null },
] as const;
/* A moment to take in the section before anything moves. */
const WAIT_MS = 1000;
const PRESS_MS = 350;
const RELEASE_MS = 450;

/* The look Menu gives its focused item, drawn on one item while the demo plays without focus. */
const DEMO_ITEM = [
  "*:nth-1:bg-neutral-soft *:nth-1:outline-2 *:nth-1:-outline-offset-2 *:nth-1:outline-solid *:nth-1:outline-border-focus",
  "*:nth-2:bg-neutral-soft *:nth-2:outline-2 *:nth-2:-outline-offset-2 *:nth-2:outline-solid *:nth-2:outline-border-focus",
  "*:nth-3:bg-neutral-soft *:nth-3:outline-2 *:nth-3:-outline-offset-2 *:nth-3:outline-solid *:nth-3:outline-border-focus",
  "*:nth-4:bg-neutral-soft *:nth-4:outline-2 *:nth-4:-outline-offset-2 *:nth-4:outline-solid *:nth-4:outline-border-focus",
] as const;

/* A key sinks in while the demo or the reader presses it. */
const KEY =
  "transition-[background-color,color,border-color,translate] duration-fast data-pressed:border-b data-pressed:border-accent data-pressed:bg-accent-soft data-pressed:text-accent-text motion-safe:data-pressed:translate-y-px";

/** Adire UI's Menu beside the keys it answers to: it plays them once on arrival, then the reader takes over. */
export function KeyboardDemo() {
  const [chosen, setChosen] = useState<MenuItem>();
  const [isHighContrast, setIsHighContrast] = useState(false);
  const { resolvedMode } = useThemeMode();
  const [isOpen, setIsOpen] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [isDriving, setIsDriving] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(rootRef);
  const isReduced = useReducedMotion();
  const canPlay = isInView && !isReduced && !isDriving;
  /* The wait, then two ticks a step, key down then key up, and a last one with nothing shown. */
  const { step: tick, isDone } = useSequence({
    length: DEMO.length * 2 + 2,
    delay: (index) =>
      index === 0 ? WAIT_MS : index % 2 === 1 ? PRESS_MS : RELEASE_MS,
    running: canPlay,
  });
  const isPlaying = canPlay && tick > 0 && !isDone;
  const demoStep = isPlaying ? DEMO[Math.floor((tick - 1) / 2)] : undefined;
  const demoItem = demoStep?.item ?? null;
  const demoKey = demoStep && tick % 2 === 1 ? demoStep.key : null;
  const shownPressed = isPlaying ? demoKey : pressed;

  /* Any key means the reader is at the keyboard, so the menu is theirs before Tab gets to it.
     A press on the inert menu lands on the box around it, and still opens it. */
  const onReader = useEffectEvent((event: Event) => {
    const isPress = event.type === "click";
    if (isPress && event.target !== menuRef.current) return;
    setIsDriving(true);
    if (isPress) setIsOpen(true);
  });
  useEffect(() => {
    if (!isPlaying) return;
    const listener = (event: Event) => onReader(event);
    window.addEventListener("keydown", listener, true);
    window.addEventListener("click", listener, true);
    return () => {
      window.removeEventListener("keydown", listener, true);
      window.removeEventListener("click", listener, true);
    };
  }, [isPlaying]);

  return (
    <Card
      ref={rootRef}
      variant="raised"
      size="lg"
      className="text-text"
      style={isHighContrast ? readHighContrastColors(resolvedMode) : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle headingLevel={3}>Try the keyboard</CardTitle>
        <Button
          variant="outline"
          tone="neutral"
          size="xs"
          pressed={isHighContrast}
          onClick={() => setIsHighContrast(!isHighContrast)}
        >
          High contrast
        </Button>
      </div>
      <p className="text-sm text-muted">
        Open the menu, then use the keys. Turn on high contrast to see the
        colors people get when their device asks for more.
      </p>
      <div className="grid gap-8 sm:grid-cols-2">
        <div
          ref={menuRef}
          className="flex min-h-48 flex-col items-start gap-4"
          onFocus={() => setIsDriving(true)}
          onKeyDownCapture={(event) => setPressed(event.key)}
          onKeyUpCapture={() => setPressed(null)}
          onBlur={(event) => {
            /* Moving between items blurs one for the next; only leaving lets the key go. */
            if (!event.currentTarget.contains(event.relatedTarget))
              setPressed(null);
          }}
        >
          {/* Inert while it plays: a menu takes focus as it opens, which would pull the reader here. */}
          <div inert={isPlaying}>
            <Menu
              /* A menu of its own for the reader, so it takes focus when they open it. */
              key={isPlaying ? "demo" : "reader"}
              open={isPlaying ? demoItem !== null : isOpen}
              onOpenChange={(next) => {
                if (!isPlaying) setIsOpen(next);
              }}
              className={demoItem === null ? undefined : DEMO_ITEM[demoItem]}
              label="Order A-1041"
              items={ITEMS}
              onSelect={setChosen}
              trigger={
                <Button
                  variant="outline"
                  tone="neutral"
                  end={<ChevronDown aria-hidden="true" />}
                >
                  Order A-1041
                </Button>
              }
            />
          </div>
          <p role="status" className="text-sm text-muted">
            {chosen ? <>You chose “{chosen.label}”.</> : null}
          </p>
        </div>
        <DescriptionList
          orientation="horizontal"
          className="content-start items-center text-sm"
          items={KEYS.map(({ action, keys }) => ({
            term: (
              <span className="flex gap-1">
                {keys.map(({ key, symbol, label }) => (
                  <Kbd
                    key={key}
                    label={label}
                    className={KEY}
                    data-pressed={shownPressed === key ? "" : undefined}
                  >
                    {symbol}
                  </Kbd>
                ))}
              </span>
            ),
            description: action,
          }))}
        />
      </div>
    </Card>
  );
}
