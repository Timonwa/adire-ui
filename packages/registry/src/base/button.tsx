"use client";

import {
  createContext,
  use,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import {
  BUTTON_JUSTIFY,
  getButtonClasses,
  type ButtonJustify,
  type ButtonRadius,
  type ButtonSize,
  type ButtonClassesOptions,
  type ButtonStyleProps,
  type ButtonTone,
  type ButtonVariant,
} from "@/lib/utils/button-classes";
import { INTERACTIVE_VARIANTS } from "@/lib/utils/scales";
import { Link } from "@/ui/base/link";
import { Spinner } from "@/ui/base/spinner";

export { BUTTON_JUSTIFY, INTERACTIVE_VARIANTS, getButtonClasses };
export type {
  ButtonClassesOptions,
  ButtonJustify,
  ButtonRadius,
  ButtonSize,
  ButtonStyleProps,
  ButtonTone,
  ButtonVariant,
};

/** The values of `loadingPlacement`: where the spinner shows while `loading`. */
export const BUTTON_LOADING_PLACEMENTS = ["start", "center"] as const;
/** A value of `loadingPlacement`: `start` in place of the `start` icon, or `center` over the hidden label. */
export type ButtonLoadingPlacement = (typeof BUTTON_LOADING_PLACEMENTS)[number];

/** The tone a container gives the Buttons inside it, as Alert does for its actions. A Button's own `tone` still wins. */
export const ButtonToneContext = createContext<ButtonTone | undefined>(
  undefined,
);

/** The props a Button takes whether it renders a `<button>` or, with `href`, an `<a>`. */
export interface ButtonCommonProps extends ButtonStyleProps {
  /** Shows a spinner and ignores clicks, while keeping the button focusable and setting `aria-busy`. With `href`, the link still works. */
  loading?: boolean;
  /** The label while `loading`, such as "Saving…", in place of `children`. */
  loadingText?: ReactNode;
  /**
   * Where the spinner shows while `loading`: `start` in place of the `start` icon, or `center`
   * over the label, which stays hidden so the button keeps its width.
   * @default "start"
   */
  loadingPlacement?: ButtonLoadingPlacement;
  /**
   * Your own spinner in place of Adire UI's, such as one that matches your brand.
   * @default Spinner
   */
  spinner?: ReactNode;
  /**
   * Keeps a disabled button in the Tab order with `aria-disabled` in place of `disabled`, so a
   * tooltip can say why it's unavailable. Presses are ignored, as they are while `loading`. It does
   * nothing with `href`.
   */
  focusableWhenDisabled?: boolean;
  /**
   * An icon before the label, sized to match `size`. Add `aria-hidden` to it, since the
   * label names the button. The spinner replaces it while `loading`.
   */
  start?: ReactNode;
  /** An icon after the label, such as a chevron, sized to match `size`. Add `aria-hidden` to it. */
  end?: ReactNode;
  /** The label. Required, because a button with no content has no accessible name. */
  children: ReactNode;
}

/** Button's props: the style props, plus a `<button>`'s attributes, or an `<a>`'s when you pass `href`. */
export type ButtonProps =
  | (ButtonCommonProps &
      ComponentProps<"button"> & {
        href?: undefined;
        /** Makes the button a toggle that stays pressed, such as Bold in a toolbar: it sets `aria-pressed` and looks pushed in while `true`. The `link` variant ignores it. */
        pressed?: boolean;
      })
  | (ButtonCommonProps &
      ComponentProps<"a"> & {
        /** Renders a link to this address, styled as a button, instead of a `<button>`. */
        href: string;
        /**
         * Replaces the router link for this one button, such as `"a"` so the browser downloads a file.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
      });

/** A native `<button>` for an action, or an `<a>` with the same classes when you pass `href`. */
export function Button(props: ButtonProps) {
  const containerTone = use(ButtonToneContext);
  const {
    variant = "solid",
    tone = containerTone ?? "primary",
    size = "md",
    radius = "md",
    fullWidth = false,
    justify = "center",
    loading = false,
    loadingText,
    loadingPlacement = "start",
    spinner,
    focusableWhenDisabled = false,
    start,
    end,
    className,
    children,
    ...rest
  } = props;
  const { pressed: isPressed } = rest as { pressed?: boolean };
  const classes = getButtonClasses({
    pressed: isPressed,
    variant,
    tone,
    size,
    radius,
    fullWidth,
    justify,
    className,
  });
  /* The spinner takes the start icon's place rather than sitting beside it, so
	   the button keeps its width and nothing shifts when a click starts work.
	   Both are sized by the size's own icon rule, as icon-button does. */
  const spinnerNode = spinner ?? <Spinner />;
  const label = loading && loadingText !== undefined ? loadingText : children;
  const centered = loading && loadingPlacement === "center";
  const content = centered ? (
    <>
      {/* Transparent, not invisible or removed: the button keeps its width, and the label
          stays its accessible name, which visibility: hidden would drop. */}
      <span className="inline-flex items-center gap-[inherit] opacity-0">
        {start}
        {label}
        {end}
      </span>
      <span className="absolute inset-0 grid place-items-center">
        {spinnerNode}
      </span>
    </>
  ) : (
    <>
      {loading ? spinnerNode : start}
      {label}
      {end}
    </>
  );

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest as ComponentProps<"a"> & {
      href: string;
      linkAs?: ElementType;
    };
    return (
      <Link
        /* The button, or the link when it has `href`. */
        data-slot="button"
        as={linkAs}
        href={href}
        className={classes}
        aria-busy={loading || undefined}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }

  const {
    type = "button",
    disabled,
    pressed,
    ...buttonProps
  } = rest as ComponentProps<"button"> & { pressed?: boolean };
  const softDisabled = Boolean(disabled) && focusableWhenDisabled;
  const inert = loading || softDisabled;
  return (
    <button
      data-slot="button"
      type={type}
      className={classes}
      /* Stays focusable while loading: disabling drops focus to <body> and
			   silences aria-busy. Activation is swallowed instead. */
      disabled={softDisabled ? undefined : disabled}
      aria-disabled={inert || undefined}
      aria-busy={loading || undefined}
      aria-pressed={variant === "link" ? undefined : pressed}
      {...buttonProps}
      /* After the spread, so the guard cannot be overwritten. preventDefault
			   also stops a submit button from submitting mid-request. */
      onClick={(event) => {
        if (inert) {
          event.preventDefault();
          return;
        }
        buttonProps.onClick?.(event);
      }}
    >
      {content}
    </button>
  );
}
