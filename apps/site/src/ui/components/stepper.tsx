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

export type StepperSize = Size;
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

export interface StepperStep {
  id: string;
  label: ReactNode;
  /** One line under the label — what this step asks for. */
  description?: ReactNode;
}

export interface StepperBaseProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "onChange"
> {
  /** Lands on the `nav`, or the `div` when the steps aren't links or buttons. */
  ref?: Ref<HTMLElement>;
  steps: StepperStep[];
  /** The step in progress, counting from zero. Pass `steps.length` when all are done. */
  current: number;
  /**
   * "horizontal" is horizontal only while the stepper is wide enough, and stacks
   * below that; "vertical" stays vertical at every width.
   */
  orientation?: StepperOrientation;
  size?: StepperSize;
  /** Accessible name for the list, or for the landmark when steps are navigable. */
  label?: string;
  /** Announced after a finished step's label, since the tick is decorative. */
  completeLabel?: string;
  /**
   * Lets a reader jump to steps they have not reached. Off by default: a flow
   * usually validates each step before allowing the next.
   */
  allowAhead?: boolean;
}

export type StepperProps =
  | (StepperBaseProps & {
      /** Makes finished steps navigable. Leave both off for a read-only indicator. */
      onStepChange?: (index: number) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (StepperBaseProps & {
      href: (step: StepperStep, index: number) => string;
      linkAs?: ElementType;
      onStepChange?: undefined;
    });

/**
 * Progress through a flow: an ordered list where each step is finished, in
 * progress, or still ahead, with the current one marked `aria-current="step"`.
 * The tick and the ring are decoration — every state is announced in words too, so
 * the progress survives a screen reader and forced-colors mode.
 *
 * Read-only by default. Pass `onStepChange` or `href` to let a reader return to a
 * finished step, and it becomes a `nav` landmark, since by then it navigates.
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
      data-slot="stepper"
      className="@container"
      {...rest}
    >
      {list}
    </div>
  );
}

export type StepperListProps = ComponentProps<"ol">;

/**
 * Numbered steps that hold any content: a heading, paragraphs, code, a list. A
 * how-to's steps rather than a flow's progress, so no step is done or current.
 * Write `StepperItem`s inside; each numbers itself, so the list works from MDX.
 */
export function StepperList({ className, ...props }: StepperListProps) {
  return (
    <ol
      /* list-none drops the list role in Safari; the count is what a screen reader needs. */
      role="list"
      data-slot="stepper-list"
      /* A CSS counter numbers the items, so an item needs no index from its parent.
         No utility exists for counters. */
      className={cn("list-none ps-0 [counter-reset:stepper-item]", className)}
      {...props}
    />
  );
}

export type StepperItemProps = ComponentProps<"li">;

/** One step of a `StepperList`: its number in a circle, joined to the next by a rule. */
export function StepperItem({
  className,
  children,
  ...props
}: StepperItemProps) {
  return (
    <li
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
        data-slot="stepper-indicator"
        className="absolute start-0 top-0 flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-sm font-semibold text-heading before:content-[counter(stepper-item)]"
      />
      <span
        aria-hidden="true"
        data-slot="stepper-separator"
        className="absolute start-4 top-9 bottom-0 w-px bg-border group-last/stepper-item:hidden"
      />
      {/* The first child sits level with the number; the rest keep a steady gap. */}
      <div
        data-slot="stepper-content"
        className="[&>*+*]:mt-2 [&>:first-child]:mt-0"
      >
        {children}
      </div>
    </li>
  );
}
