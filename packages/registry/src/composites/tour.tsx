"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { CloseButton } from "@/ui/base/close-button";
import {
  useAnchoredPanel,
  type AnchorAlign,
  type AnchorSide,
} from "@/lib/utils/anchor";
import { cn } from "@/lib/utils/cn";
import { useEscapeKey } from "@/lib/utils/dismiss";
import { useReturnFocus } from "@/lib/utils/focus";
import { PANEL, POPOVER_RESET, TITLE_TEXT } from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** One step of a tour: what it points at and what it says. */
export interface TourStep {
  /** The element the step points at: a CSS selector such as `"#new-pattern"`, or a function that returns it. It has to be on the page while the step shows, and can't be an SVG element. */
  target: string | (() => HTMLElement | null);
  /** The step's title, which names its panel. */
  title: ReactNode;
  /** What the step says about the element. */
  content: ReactNode;
  /**
   * The edge of the element the panel opens from. It opens from the opposite edge when there's no room.
   * @default "bottom"
   */
  side?: AnchorSide;
  /**
   * Where the panel sits along that edge: lined up with the element's start, center, or end.
   * @default "start"
   */
  align?: AnchorAlign;
}

/** The words Tour shows and screen readers read, for your app's own wording or language. */
export interface TourLabels {
  /** The button that moves to the next step. */
  next: string;
  /** The button that moves to the step before. */
  back: string;
  /** The button on the last step, which ends the tour. */
  done: string;
  /** The close button's accessible name. */
  close: string;
  /** Returns the text that says where the reader is, such as "Step 2 of 4". `step` counts from 1. */
  progress: (step: number, total: number) => string;
}

/** The English words Tour uses for each label you don't pass. */
export const DEFAULT_TOUR_LABELS: TourLabels = {
  next: "Next",
  back: "Back",
  done: "Done",
  close: "Close the tour",
  progress: (step, total) => `Step ${step} of ${total}`,
};

/** A value of `headingLevel`: the heading level of each step's title, from 2 to 6. */
export type TourHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Tour's props. */
export interface TourProps {
  /** The steps, in order. */
  steps: readonly TourStep[];
  /** Whether the tour is showing. Set it from your own state. */
  open: boolean;
  /** Called with `false` when the reader closes the tour, finishes it, or presses Escape. Pass your state's setter. */
  onOpenChange: (open: boolean) => void;
  /** The step shown, counted from 0, for a step you control. Pair it with `onStepChange`. */
  step?: number;
  /** The step shown at first, counted from 0, when `step` isn't passed. */
  defaultStep?: number;
  /** Called with the new step, counted from 0, when the reader presses Next or Back. */
  onStepChange?: (step: number) => void;
  /** Called when the reader presses Done on the last step, before the tour closes. */
  onFinish?: () => void;
  /** The words Tour shows and screen readers read. Pass only the ones you change, and the rest stay in English. */
  labels?: Partial<TourLabels>;
  /** The heading level of each step's title, so it fits the page's outline. */
  headingLevel?: TourHeadingLevel;
  /** Classes for the panel, merged with Tour's own. */
  className?: string;
}

function findTarget(target: TourStep["target"]): HTMLElement | null {
  if (typeof target === "function") return target();
  const found = document.querySelector(target);
  return found instanceof HTMLElement ? found : null;
}

/**
 * A guided tour of a page, one step at a time, each a panel beside the element it explains,
 * with Back, Next, and Done. The page stays usable behind it. Focus moves to the panel at
 * each step, and returns to where it was when the tour ends.
 */
export function Tour({
  steps,
  open,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onFinish,
  labels,
  headingLevel = 2,
  className,
}: TourProps) {
  const Heading = `h${headingLevel}` as const;
  const words = { ...DEFAULT_TOUR_LABELS, ...labels };
  const id = useId();
  const titleId = `${id}-title`;
  const contentId = `${id}-content`;
  const panelRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const [rawStep, setStep] = useControllableState(stepProp, {
    defaultValue: defaultStep,
    onValueChange: onStepChange,
  });
  const index = Math.min(Math.max(rawStep, 0), Math.max(steps.length - 1, 0));
  const current = steps[index];
  const isLast = index === steps.length - 1;

  /* Found before the panel measures, so each step lands beside its own element. */
  useLayoutEffect(() => {
    anchorRef.current = open && current ? findTarget(current.target) : null;
  });
  useAnchoredPanel(anchorRef, panelRef, {
    open: open && Boolean(current),
    side: current?.side ?? "bottom",
    align: current?.align ?? "start",
    gap: 10,
  });
  useReturnFocus(open, { containerRef: panelRef });
  useEscapeKey(() => onOpenChange(false), { enabled: open });

  /* Each step brings its element into view and moves focus to its panel, so a screen
     reader starts at the step's title. */
  useEffect(() => {
    if (!open) return;
    anchorRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    panelRef.current?.focus({ preventScroll: true });
  }, [open, index]);

  if (!current) return null;

  return (
    <div
      ref={panelRef}
      popover="manual"
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={contentId}
      /* Focusable by script, so focus can land on the panel itself at each step. */
      tabIndex={-1}
      /* The panel of the step shown. It takes `className`. */
      data-slot="tour"
      className={cn(
        `${POPOVER_RESET} w-80 max-w-[calc(100vw-2rem)] rounded-lg p-4 outline-hidden`,
        PANEL,
        !open && "hidden",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Heading
          id={titleId}
          /* The step's title, a heading. */
          data-slot="tour-title"
          className={TITLE_TEXT}
        >
          {current.title}
        </Heading>
        <CloseButton
          label={words.close}
          size="xs"
          onClick={() => onOpenChange(false)}
        />
      </div>
      <div
        id={contentId}
        /* The step's `content`. */
        data-slot="tour-content"
        className="mt-1.5 text-sm text-text"
      >
        {current.content}
      </div>
      <div
        /* The row with the step count and the buttons. */
        data-slot="tour-footer"
        className="mt-4 flex items-center justify-between gap-3"
      >
        <span className="text-xs text-muted tabular-nums">
          {words.progress(index + 1, steps.length)}
        </span>
        <div className="flex gap-2">
          {index > 0 && (
            <Button
              size="sm"
              variant="ghost"
              tone="neutral"
              onClick={() => setStep(index - 1)}
            >
              {words.back}
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => {
              if (!isLast) {
                setStep(index + 1);
                return;
              }
              onFinish?.();
              onOpenChange(false);
            }}
          >
            {isLast ? words.done : words.next}
          </Button>
        </div>
      </div>
    </div>
  );
}
