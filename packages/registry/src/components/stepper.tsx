import type {
  ComponentProps,
  ElementType,
  HTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING, type Size } from "@/lib/utils/scales";

/** A value of `size`: the markers, text and spacing together, from `xs` to `3xl`. */
export type StepperSize = Size;
/** A value of `orientation`: `horizontal` lays the steps in a row once the stepper is wide enough, `vertical` stacks them at every width. */
export type StepperOrientation = "horizontal" | "vertical";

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
    label: "text-xs",
    description: "text-xs",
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
    label: "text-sm",
    description: "text-xs",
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
    label: "text-sm",
    description: "text-sm",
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
    label: "text-base",
    description: "text-sm",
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
    label: "text-base",
    description: "text-base",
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
    label: "text-lg",
    description: "text-base",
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
    label: "text-xl",
    description: "text-lg",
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
  /** The step's unique id, used as its React key and passed to `href`. */
  id: string;
  /** The step's name, shown beside or under its marker. */
  label: ReactNode;
  /** A line under the label saying what the step asks for. */
  description?: ReactNode;
}

/** The props Stepper takes in every mode, plus every HTML attribute except `children` and `onChange`. */
export interface StepperBaseProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "onChange"
> {
  /** Lands on the `<nav>`, or on the `<div>` when the steps aren't links or buttons. */
  ref?: Ref<HTMLElement>;
  /** The steps, in order. */
  steps: StepperStep[];
  /** The index of the step in progress, counting from zero. Pass `steps.length` when every step is done. */
  current: number;
  /**
   * `horizontal` lays the steps in a row while the stepper is wide enough and stacks them
   * when it's narrower; `vertical` stacks them at every width.
   */
  orientation?: StepperOrientation;
  /** Sets the markers, text and spacing together. */
  size?: StepperSize;
  /** The list's accessible name, or the navigation landmark's when the steps are links or buttons. */
  label?: string;
  /** The word screen readers hear after a finished step's label, since the tick is hidden from them. */
  completeLabel?: string;
  /**
   * Makes the steps not yet reached links or buttons too, with `href` or `onStepChange`.
   * Off by default, since a flow usually checks each step before the next.
   */
  allowAhead?: boolean;
}

/**
 * Stepper's props. Pass `onStepChange` for buttons, `href` for links, or neither for a
 * read-only list; the type refuses both.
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
 * Shows progress through a flow as an ordered list of finished, current and upcoming steps,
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
  completeLabel = "completed",
  allowAhead = false,
  className,
  ...props
}: StepperProps) {
  const { href, linkAs, onStepChange, ref, ...rest } = props as {
    href?: (step: StepperStep, index: number) => string;
    linkAs?: ElementType;
    onStepChange?: (index: number) => void;
  } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };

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
      /* The ordered list of steps. It takes `className`. */
      data-slot="stepper-list"
      aria-label={interactive ? undefined : label}
      className={cn("flex list-none flex-col", wide("@md:flex-row"), className)}
    >
      {steps.map((step, index) => {
        const complete = index < current;
        const isCurrent = index === current;
        const reachable = interactive && (complete || allowAhead);
        const isLast = index === steps.length - 1;
        const runRule = complete ? "bg-accent" : "bg-border";

        const marker = (
          <span
            aria-hidden="true"
            /* A step's marker: its number, or a tick once it's finished. */
            data-slot="stepper-indicator"
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full font-semibold leading-none",
              sizes.marker,
              sizes.markerText,
              complete && "bg-accent text-on-accent",
              isCurrent && "border-2 border-accent bg-bg text-accent-text",
              !complete &&
                !isCurrent &&
                "border border-border bg-bg-subtle text-muted",
            )}
          >
            {complete ? CHECK : index + 1}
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
              {complete && (
                <span className="sr-only">{`, ${completeLabel}`}</span>
              )}
            </span>
            {step.description && (
              <span
                /* The line under a step's label. */
                data-slot="stepper-description"
                className={cn("text-muted", sizes.description)}
              >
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
                    index <= current ? "bg-accent" : "bg-border",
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
      /* The box around the list: a navigation landmark when steps are links or buttons. */
      data-slot="stepper"
      aria-label={label}
      className="@container"
      ref={ref}
      {...rest}
    >
      {list}
    </nav>
  ) : (
    <div
      /* Sound: React only ever writes this div into the ref. */
      ref={ref as Ref<HTMLDivElement>}
      /* The box around the list: a navigation landmark when steps are links or buttons. */
      data-slot="stepper"
      className="@container"
      {...rest}
    >
      {list}
    </div>
  );
}

/** StepperList's props: every `<ol>` attribute. */
export type StepperListProps = ComponentProps<"ol">;

/**
 * Numbered steps that hold any content, such as a heading, paragraphs and code: the steps of a
 * how-to rather than a flow's progress, so no step is done or current. Put `StepperItem`s
 * inside; each numbers itself, so the list works from MDX.
 */
export function StepperList({ className, ...props }: StepperListProps) {
  return (
    <ol
      /* list-none drops the list role in Safari; the count is what a screen reader needs. */
      role="list"
      /* The ordered list of steps. It takes `className`. */
      data-slot="stepper-list"
      /* A CSS counter numbers the items, so an item needs no index from its parent.
         No utility exists for counters. */
      className={cn("list-none ps-0 [counter-reset:stepper-item]", className)}
      {...props}
    />
  );
}

/** StepperItem's props: every `<li>` attribute, with the step's content as `children`. */
export type StepperItemProps = ComponentProps<"li">;

/** One step of a `StepperList`: its number in a circle, joined to the next by a rule, beside your content. */
export function StepperItem({
  className,
  children,
  ...props
}: StepperItemProps) {
  return (
    <li
      /* One step, with its marker, text and the rules joining it to its neighbors. */
      data-slot="stepper-item"
      className={cn(
        "group/stepper-item relative mt-0 ps-11 pb-12 [counter-increment:stepper-item] last:pb-0 sm:ps-12",
        className,
      )}
      {...props}
    >
      {/* Hidden, since the list already gives its count and position. */}
      <span
        aria-hidden="true"
        /* A step's marker: its number, or a tick once it's finished. */
        data-slot="stepper-indicator"
        className="absolute start-0 top-0 flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-sm font-semibold text-heading before:content-[counter(stepper-item)]"
      />
      <span
        aria-hidden="true"
        /* A rule joining two steps' markers. */
        data-slot="stepper-separator"
        className="absolute start-4 top-9 bottom-0 w-px bg-border group-last/stepper-item:hidden"
      />
      {/* The first child sits level with the number; the rest keep a steady gap. */}
      <div
        /* The box holding a StepperItem's content. */
        data-slot="stepper-content"
        className="[&>*+*]:mt-2 [&>:first-child]:mt-0"
      >
        {children}
      </div>
    </li>
  );
}
