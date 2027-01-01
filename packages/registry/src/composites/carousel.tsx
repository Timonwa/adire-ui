"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useEffectEvent,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING } from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** The words Carousel shows and reads, so they can be in your app's language. */
export interface CarouselLabels {
  /** The button to the slide before. */
  previous: string;
  /** The button to the next slide. */
  next: string;
  /** The button that starts the slides turning again after a pause. */
  play: string;
  /** The button that stops them. */
  pause: string;
  /** Names one slide by its place, such as "2 of 5". */
  slide: (position: number, total: number) => string;
  /** Names the button that shows one slide, such as "Show slide 2". */
  goTo: (position: number) => string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_CAROUSEL_LABELS: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  play: "Play",
  pause: "Pause",
  slide: (position, total) => `${position} of ${total}`,
  goTo: (position) => `Show slide ${position}`,
};

/** Carousel's props, plus every `<section>` attribute. */
export interface CarouselProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** The slides, one element each, such as a figure with a photo and a caption. */
  children: ReactNode;
  /** The carousel's accessible name, such as "New cloths". */
  label: string;
  /** The slide shown, from 0, to control it. Pair it with `onIndexChange`. */
  index?: number;
  /**
   * The slide shown at first, when you don't pass `index`.
   * @default 0
   */
  defaultIndex?: number;
  /** Called with the new slide's index when the reader moves. */
  onIndexChange?: (index: number) => void;
  /** Goes from the last slide back to the first, and the other way. */
  loop?: boolean;
  /**
   * Turns the slides on their own, every this many milliseconds, and adds a Pause button.
   * They hold still while the reader points at or tabs into the carousel, and wait for
   * Play when the reader's device asks for reduced motion.
   */
  autoPlayInterval?: number;
  /** The words Carousel shows and reads, merged over `DEFAULT_CAROUSEL_LABELS`. */
  labels?: Partial<CarouselLabels>;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const ARROW = (direction: "previous" | "next") => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    /* Previous points to the reading start, so it mirrors in right to left. */
    className="rtl:-scale-x-100"
  >
    <path d={direction === "previous" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
  </svg>
);

/**
 * Slides shown one at a time, such as new cloths at the top of a shop, with Previous and
 * Next buttons and a button for each slide. It's the ARIA carousel pattern: a named
 * region of slides named by their place. It turns on its own only with
 * `autoPlayInterval`, which adds a button to pause it (WCAG 2.2.2).
 */
export function Carousel({
  children,
  label,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop = false,
  autoPlayInterval,
  labels,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: CarouselProps) {
  const words = { ...DEFAULT_CAROUSEL_LABELS, ...labels };
  const id = useId();
  const slides = Children.toArray(children);
  const total = slides.length;
  const [rawIndex, setIndex] = useControllableState(indexProp, {
    defaultValue: defaultIndex,
    onValueChange: onIndexChange,
  });
  const index = Math.min(Math.max(rawIndex, 0), Math.max(total - 1, 0));
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  /* Undefined until the reader presses Play or Pause, which then decides over the device. */
  const [playChoice, setPlayChoice] = useState<boolean>();
  const playing = playChoice ?? !prefersReducedMotion;
  /* Paused while the reader points at or works inside the carousel, so it never moves under them. */
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const canPlay = autoPlayInterval !== undefined && total > 1;
  const rotating = canPlay && playing && !hovered && !focused;

  const go = (next: number) => {
    const target = loop
      ? (next + total) % total
      : Math.min(Math.max(next, 0), total - 1);
    if (target !== index) setIndex(target);
  };

  const advance = useEffectEvent(() => go(index + 1 >= total ? 0 : index + 1));
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => advance(), autoPlayInterval);
    return () => window.clearInterval(timer);
  }, [rotating, autoPlayInterval]);

  return (
    <section
      {...props}
      aria-roledescription="carousel"
      aria-label={label}
      /* The carousel: the slides and their controls. It takes `className`. */
      data-slot="carousel"
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        /* A tap has no pointer to move away, so it would hold the slides for good. */
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        /* Only keyboard focus holds them: a click leaves focus behind on the button.
           The Play button never does, or pressing it would start nothing. */
        setFocused(
          event.target.matches(":focus-visible") &&
            !event.target.matches('[data-slot="carousel-play"]'),
        );
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="relative overflow-hidden rounded-lg">
        <div
          id={`${id}-slides`}
          /* Read aloud as the slide changes, except while turning on its own, when it would talk over the reader. */
          aria-live={rotating ? "off" : "polite"}
          /* The row of slides, moved so the current one shows. */
          data-slot="carousel-track"
          style={{ "--carousel-shift": `${index * 100}%` } as CSSProperties}
          className={cn(
            "flex transition-transform duration-(--duration-slow,400ms) motion-reduce:transition-none",
            /* Back along the reading direction by one width per slide, so the current one shows. */
            "-translate-x-(--carousel-shift) rtl:translate-x-(--carousel-shift)",
          )}
        >
          {slides.map((slide, at) => (
            <div
              /* Children.toArray gives each slide a key of its own. */
              key={isValidElement(slide) && slide.key !== null ? slide.key : at}
              role="group"
              aria-roledescription="slide"
              aria-label={words.slide(at + 1, total)}
              /* The slides not showing take no focus and aren't read. */
              inert={at !== index}
              /* One slide. */
              data-slot="carousel-slide"
              className="w-full shrink-0"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      <div
        /* The controls under the slides. */
        data-slot="carousel-controls"
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-1">
          <IconButton
            label={words.previous}
            aria-controls={`${id}-slides`}
            disabled={!loop && index === 0}
            onClick={() => go(index - 1)}
            size="sm"
          >
            {ARROW("previous")}
          </IconButton>
          <IconButton
            label={words.next}
            aria-controls={`${id}-slides`}
            disabled={!loop && index === total - 1}
            onClick={() => go(index + 1)}
            size="sm"
          >
            {ARROW("next")}
          </IconButton>
          {canPlay && (
            <Button
              size="sm"
              variant="ghost"
              tone="neutral"
              /* The button that pauses and plays the slides. */
              data-slot="carousel-play"
              onClick={() => setPlayChoice(!playing)}
              /* Pointing at this button doesn't hold the slides, so Play starts them at once. */
              onPointerEnter={() => setHovered(false)}
              onPointerLeave={(event) =>
                setHovered(event.pointerType !== "touch")
              }
            >
              {playing ? words.pause : words.play}
            </Button>
          )}
        </div>
        <div
          /* The buttons that show each slide. */
          data-slot="carousel-picker"
          className="flex items-center gap-1"
        >
          {slides.map((_, at) => (
            <button
              key={at}
              type="button"
              aria-label={words.goTo(at + 1)}
              aria-current={at === index ? "true" : undefined}
              aria-controls={`${id}-slides`}
              onClick={() => go(at)}
              /* A 24px target around a small dot (2.5.8). */
              className={cn(
                "grid size-6 place-items-center rounded-full",
                FOCUS_RING,
              )}
            >
              <span
                aria-hidden="true"
                /* The current slide's dot is wider as well as darker, so it never rests on color alone. */
                className={cn(
                  "block h-2 rounded-full",
                  at === index ? "w-4 bg-accent" : "w-2 bg-border-strong",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
