import { useId } from "react";
import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  LABEL_TONE_CLASSES,
  SOLID_TONE_CLASSES,
  type BrandTone,
  type Size,
  TEXT_CLASSES,
  TEXT_SUPPORTING_CLASSES,
} from "@/lib/utils/scales";

/** A value of `size`: the markers, text, and spacing together, from `xs` to `3xl`. */
export type StepperSize = Size;
/** The values of `orientation`: whether the steps sit in a row or a column. */
export const STEPPER_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` lays the steps in a row once the stepper is wide enough, and `vertical` stacks them at every width. */
export type StepperOrientation = (typeof STEPPER_ORIENTATIONS)[number];
/** A value of `tone`: the color of the progress through the steps, `primary`, `secondary`, or `neutral`. */
export type StepperTone = BrandTone;
/** The values of a step's `status`: what to say about a step beyond where it sits in the flow. */
export const STEPPER_STEP_STATUSES = ["error", "optional"] as const;
/** A value of a step's `status`: `error` for a step that needs fixing, or `optional` for one the reader may skip. */
export type StepperStepStatus = (typeof STEPPER_STEP_STATUSES)[number];

/* Progress in the tone: a finished marker's fill, the current marker's ring and text, and the rules. */
const TONE_CLASSES: Record<
  StepperTone,
  { done: string; current: string; rule: string }
> = {
  primary: {
    done: SOLID_TONE_CLASSES.primary,
    current: "border-accent text-accent-text",
    rule: "bg-accent",
  },
  secondary: {
    done: SOLID_TONE_CLASSES.secondary,
    current: "border-secondary text-secondary-text",
    rule: "bg-secondary",
  },
  neutral: {
    done: SOLID_TONE_CLASSES.neutral,
    current: "border-neutral-tone text-text",
    rule: "bg-neutral-tone",
  },
};

/** Stepper's words: what screen readers hear for a finished or failed step, and the optional mark. */
export interface StepperLabels {
  /** Heard after a finished step's label, since its tick is hidden from screen readers. */
  complete: string;
  /** Heard after a step with `status: "error"`, since its mark is hidden from screen readers. */
  error: string;
  /** Shown under a step with `status: "optional"`, and read with it. */
  optional: string;
}

/** Stepper's English words, which `labels` replaces one by one. */
export const DEFAULT_STEPPER_LABELS: StepperLabels = {
  complete: "completed",
  error: "has an error",
  optional: "Optional",
};

const SIZES: Record<
  StepperSize,
  {
    marker: string;
    markerText: string;
    label: string;
    description: string;
    gap: string;
    /* Every class is written out in full, `@md:` included: the compiler finds
		   classes by reading the source, so a name built from a variable produces no
		   CSS at all. `railTop` is half a marker, where a horizontal rule meets the
		   circle; `vRuleTop` is a whole one, where a vertical rule leaves it. */
    gapWide: string;
    railTopWide: string;
    railInsetStartWide: string;
    railInsetEndWide: string;
    vRuleTop: string;
    vRuleStart: string;
    stack: string;
  }
> = {
  xs: {
    marker: "size-5",
    markerText: "text-2xs",
    label: TEXT_CLASSES.xs,
    description: TEXT_SUPPORTING_CLASSES.xs,
    gap: "gap-1.5",
    gapWide: "@md:gap-2",
    railTopWide: "@md:top-2.5",
    railInsetStartWide: "@md:me-2.5",
    railInsetEndWide: "@md:ms-2.5",
    vRuleTop: "top-5",
    vRuleStart: "start-2.5",
    stack: "pb-3",
  },
  sm: {
    marker: "size-6",
    markerText: "text-xs",
    label: TEXT_CLASSES.sm,
    description: TEXT_SUPPORTING_CLASSES.sm,
    gap: "gap-2",
    gapWide: "@md:gap-2.5",
    railTopWide: "@md:top-3",
    railInsetStartWide: "@md:me-3",
    railInsetEndWide: "@md:ms-3",
    vRuleTop: "top-6",
    vRuleStart: "start-3",
    stack: "pb-4",
  },
  md: {
    marker: "size-8",
    markerText: "text-sm",
    label: TEXT_CLASSES.md,
    description: TEXT_SUPPORTING_CLASSES.md,
    gap: "gap-2.5",
    gapWide: "@md:gap-3",
    railTopWide: "@md:top-4",
    railInsetStartWide: "@md:me-4",
    railInsetEndWide: "@md:ms-4",
    vRuleTop: "top-8",
    vRuleStart: "start-4",
    stack: "pb-5",
  },
  lg: {
    marker: "size-9",
    markerText: "text-sm",
    label: TEXT_CLASSES.lg,
    description: TEXT_SUPPORTING_CLASSES.lg,
    gap: "gap-3",
    gapWide: "@md:gap-3.5",
    railTopWide: "@md:top-4.5",
    railInsetStartWide: "@md:me-4.5",
    railInsetEndWide: "@md:ms-4.5",
    vRuleTop: "top-9",
    vRuleStart: "start-4.5",
    stack: "pb-6",
  },
  xl: {
    marker: "size-10",
    markerText: "text-base",
    label: TEXT_CLASSES.xl,
    description: TEXT_SUPPORTING_CLASSES.xl,
    gap: "gap-3",
    gapWide: "@md:gap-4",
    railTopWide: "@md:top-5",
    railInsetStartWide: "@md:me-5",
    railInsetEndWide: "@md:ms-5",
    vRuleTop: "top-10",
    vRuleStart: "start-5",
    stack: "pb-7",
  },
  "2xl": {
    marker: "size-12",
    markerText: "text-lg",
    label: TEXT_CLASSES["2xl"],
    description: TEXT_SUPPORTING_CLASSES["2xl"],
    gap: "gap-3.5",
    gapWide: "@md:gap-5",
    railTopWide: "@md:top-6",
    railInsetStartWide: "@md:me-6",
    railInsetEndWide: "@md:ms-6",
    vRuleTop: "top-12",
    vRuleStart: "start-6",
    stack: "pb-8",
  },
  "3xl": {
    marker: "size-14",
    markerText: "text-xl",
    label: TEXT_CLASSES["3xl"],
    description: TEXT_SUPPORTING_CLASSES["3xl"],
    gap: "gap-4",
    gapWide: "@md:gap-6",
    railTopWide: "@md:top-7",
    railInsetStartWide: "@md:me-7",
    railInsetEndWide: "@md:ms-7",
    vRuleTop: "top-14",
    vRuleStart: "start-7",
    stack: "pb-10",
  },
};

const CHECK = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[60%]"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/** One step of the flow, as an entry in `steps`. */
export interface StepperStep {
  /** The step's unique id, used as its React key. Your `href` function receives it with the step, to build an address from. */
  id: string;
  /** The step's name, shown beside or under its marker. */
  label: ReactNode;
  /** A line under the label saying what the step asks for. */
  description?: ReactNode;
  /** Marks the step `error`, such as when it has a field to fix, or `optional`, when the reader may skip it. */
  status?: StepperStepStatus;
  /** Keeps the reader from going to this step when the others are links or buttons, such as a payment already taken. Its marker fades. */
  disabled?: boolean;
}

/** The props Stepper takes whether its steps are text, links, or buttons, plus every other HTML attribute, which goes to the box around the list. */
export interface StepperBaseProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "onChange"
> {
  /** The box around the list: a `<nav>` when steps are links or buttons, or a `<div>` when they're text. */
  ref?: Ref<HTMLElement>;
  /** The steps, in order. */
  steps: StepperStep[];
  /** The index of the step in progress, counting from zero. Pass `steps.length` when every step is done. */
  current: number;
  /**
   * `horizontal` lays the steps in a row while the stepper has 28rem or more, and stacks them
   * in less. `vertical` stacks them at every width.
   */
  orientation?: StepperOrientation;
  /** Sets the markers, text, and spacing together. */
  size?: StepperSize;
  /** The name screen readers use for the list, or for the navigation landmark when steps are links or buttons. It isn't shown. */
  label?: string;
  /**
   * The words for finished, failed, and optional steps, to replace any of the English defaults.
   * @default DEFAULT_STEPPER_LABELS
   */
  labels?: Partial<StepperLabels>;
  /**
   * The color of finished steps, the current step, and the rules between them. For a color
   * of your own, set `--accent`, `--on-accent`, and `--accent-text` in `className`.
   * @default "primary"
   */
  tone?: StepperTone;
  /**
   * Makes the current step and the ones after it links or buttons too, with `href` or
   * `onStepChange`. Off by default, since a flow usually checks each step before the next.
   */
  allowAhead?: boolean;
}

/**
 * Stepper's props. Pass `onStepChange` for buttons, `href` for links, or neither for a
 * read-only list. The type refuses both together.
 */
export type StepperProps =
  | (StepperBaseProps & {
      /** Called with a step's index when the reader picks it. It makes finished steps buttons. */
      onStepChange?: (index: number) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (StepperBaseProps & {
      /** Returns a step's address, given the step and its index. It makes finished steps links. */
      href: (step: StepperStep, index: number) => string;
      /**
       * Replaces the router link for every step link, such as `"a"` so the browser handles the addresses.
       * @default LinkProvider's link, or "a"
       */
      linkAs?: ElementType;
      onStepChange?: undefined;
    });

/**
 * Shows progress through a flow as an ordered list of finished, current, and upcoming steps,
 * with the current one marked `aria-current="step"` and each finished one named in words.
 * Read-only by default. Pass `onStepChange` or `href` to let the reader go back to a finished
 * step, and it becomes a `<nav>` landmark.
 */
export function Stepper({
  steps,
  current,
  orientation = "horizontal",
  size = "md",
  label = "Progress",
  labels: labelOverrides,
  tone = "primary",
  allowAhead = false,
  className,
  ...props
}: StepperProps) {
  const { href, linkAs, onStepChange, ref, ...rest } = props as {
    href?: (step: StepperStep, index: number) => string;
    linkAs?: ElementType;
    onStepChange?: (index: number) => void;
  } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };

  const labels = { ...DEFAULT_STEPPER_LABELS, ...labelOverrides };
  const tones = TONE_CLASSES[tone];
  const id = useId();
  const sizes = SIZES[size];
  const interactive = Boolean(href || onStepChange);
  const isVertical = orientation === "vertical";
  /* Applied only in horizontal mode, and only past the container's md: four steps
	   side by side on a phone is four columns of wrapped words. A container query,
	   not a breakpoint — what matters is the stepper's width, not the window's. */
  const wide = (classes: string) => (isVertical ? undefined : classes);

  const list = (
    <ol
      role="list"
      /* The ordered list of steps. */
      data-slot="stepper-list"
      aria-label={interactive ? undefined : label}
      className={cn("flex list-none flex-col", wide("@md:flex-row"))}
    >
      {steps.map((step, index) => {
        const complete = index < current;
        const isCurrent = index === current;
        const isError = step.status === "error";
        const reachable =
          interactive && !step.disabled && (complete || allowAhead);
        const isLast = index === steps.length - 1;
        const runRule = complete ? tones.rule : "bg-border";
        const labelId = `${id}-${index}-label`;
        const descriptionId = `${id}-${index}-description`;
        const hasDescription =
          Boolean(step.description) || step.status === "optional";

        const marker = (
          <span
            aria-hidden="true"
            /* A step's marker: its number, or a tick once it's finished. */
            data-slot="stepper-indicator"
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full font-semibold leading-none",
              sizes.marker,
              sizes.markerText,
              isError
                ? cn("border-2 border-danger", LABEL_TONE_CLASSES.soft.danger)
                : complete
                  ? tones.done
                  : isCurrent
                    ? cn("border-2 bg-bg", tones.current)
                    : "border border-border bg-bg-subtle text-muted",
              step.disabled && "opacity-50",
            )}
          >
            {isError ? "!" : complete ? CHECK : index + 1}
          </span>
        );

        const text = (
          <span
            className={cn(
              "flex flex-col gap-0.5 text-start",
              wide("@md:text-center"),
            )}
          >
            <span
              id={labelId}
              /* A step's label. */
              data-slot="stepper-label"
              className={cn(
                "font-semibold",
                sizes.label,
                isCurrent || complete ? "text-heading" : "text-muted",
              )}
            >
              {step.label}
              {/* The tick is decoration, and no ARIA state means "done", so the
							   word carries it. "Current" is left to aria-current, which a
							   screen reader announces in its own language. */}
              {complete && !isError && (
                <span className="sr-only">{`, ${labels.complete}`}</span>
              )}
              {isError && (
                <span className="sr-only">{`, ${labels.error}`}</span>
              )}
            </span>
            {hasDescription && (
              <span
                id={descriptionId}
                /* The line under a step's label, with the optional mark. */
                data-slot="stepper-description"
                className={cn(
                  isError ? "text-danger-text" : "text-muted",
                  sizes.description,
                )}
              >
                {step.status === "optional" && (
                  <span
                    /* The word for an optional step, over its description. */
                    data-slot="stepper-optional"
                    className="block italic"
                  >
                    {labels.optional}
                  </span>
                )}
                {step.description}
              </span>
            )}
          </span>
        );

        /* The marker and the words are one control, so clicking the circle does
				   what clicking its label does. The rules stay outside it: they belong to
				   the flow rather than either step, and a rule is not a place to click. */
        const body = (
          <span
            className={cn(
              "flex items-start",
              sizes.gap,
              wide(cn("@md:flex-col @md:items-center", sizes.gapWide)),
            )}
          >
            {marker}
            {text}
          </span>
        );

        return (
          <li
            key={step.id}
            /* One step, with its marker, text and the rules joining it to its neighbors. */
            data-slot="stepper-item"
            /* On the control when there is one — that is what a keyboard user
						   focuses, and ARIA on a wrapper they never reach announces
						   nothing. Static steps keep it here, where browse mode finds it. */
            aria-current={isCurrent && !reachable ? "step" : undefined}
            className={cn(
              "relative flex",
              !isLast && sizes.stack,
              wide("@md:min-w-0 @md:flex-1 @md:justify-center @md:pb-0"),
            )}
          >
            {!isLast && (
              /* Down the marker column, to the next step. */
              <span
                aria-hidden="true"
                /* A rule joining two steps' markers. */
                data-slot="stepper-separator"
                className={cn(
                  "absolute bottom-0 w-px",
                  sizes.vRuleTop,
                  sizes.vRuleStart,
                  runRule,
                  wide("@md:hidden"),
                )}
              />
            )}

            {!isVertical && (
              /* Half a rule each side of the marker, so the markers sit at even
							   intervals however the words wrap. */
              <>
                <span
                  aria-hidden="true"
                  /* A rule joining two steps' markers. */
                  data-slot="stepper-separator"
                  className={cn(
                    "absolute hidden h-px @md:block @md:start-0 @md:end-1/2",
                    sizes.railTopWide,
                    sizes.railInsetStartWide,
                    index === 0 && "@md:invisible",
                    index <= current ? tones.rule : "bg-border",
                  )}
                />
                <span
                  aria-hidden="true"
                  /* A rule joining two steps' markers. */
                  data-slot="stepper-separator"
                  className={cn(
                    "absolute hidden h-px @md:block @md:start-1/2 @md:end-0",
                    sizes.railTopWide,
                    sizes.railInsetEndWide,
                    isLast && "@md:invisible",
                    runRule,
                  )}
                />
              </>
            )}

            {reachable ? (
              href ? (
                <Link
                  as={linkAs}
                  /* The link or button around a step the reader can go to. */
                  data-slot="stepper-trigger"
                  href={href(step, index)}
                  aria-current={isCurrent ? "step" : undefined}
                  /* Named by the label alone, so the description doesn't run into it. */
                  aria-labelledby={labelId}
                  aria-describedby={hasDescription ? descriptionId : undefined}
                  /* flex, so the content sits at the top of a stretched control: a
									   button centers its own content vertically, which drops the
									   marker of any step whose words are shorter than its tallest
									   sibling's out of line with the rest. */
                  className={cn("flex no-underline", FOCUS_RING)}
                >
                  {body}
                </Link>
              ) : (
                <button
                  type="button"
                  /* The link or button around a step the reader can go to. */
                  data-slot="stepper-trigger"
                  onClick={() => onStepChange?.(index)}
                  aria-current={isCurrent ? "step" : undefined}
                  /* Named by the label alone, so the description doesn't run into it. */
                  aria-labelledby={labelId}
                  aria-describedby={hasDescription ? descriptionId : undefined}
                  className={cn("flex", FOCUS_RING)}
                >
                  {body}
                </button>
              )
            ) : (
              body
            )}
          </li>
        );
      })}
    </ol>
  );

  /* The query container is the wrapper, never the list: an element cannot answer a
	   container query it declares itself. */
  return interactive ? (
    <nav
      /* The box around the list, which takes `className`: a navigation landmark when steps are links or buttons. */
      data-slot="stepper"
      aria-label={label}
      className={cn("@container", className)}
      ref={ref}
      {...rest}
    >
      {list}
    </nav>
  ) : (
    <div
      /* Sound: React only ever writes this div into the ref. */
      ref={ref as Ref<HTMLDivElement>}
      /* The box around the list, which takes `className`: a navigation landmark when steps are links or buttons. */
      data-slot="stepper"
      className={cn("@container", className)}
      {...rest}
    >
      {list}
    </div>
  );
}
