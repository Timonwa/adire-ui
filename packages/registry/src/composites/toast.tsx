"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode, Ref } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import type { Tone } from "@/lib/utils/scales";
import { LiveText } from "@/ui/composites/live-shared";

/* `satisfies` checks each one is a real tone. */
/** The tones a toast takes, one per kind of outcome. A toast reports what happened, so the brand tones are left out. */
export const TOAST_TONES = [
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const satisfies readonly Tone[];

/* As in @timonwa/react-hooks' useMountTransition: long past any exit animation. */
const EXIT_FALLBACK_MS = 1000;
/** The `tone` field's type: the outcome a toast reports, which sets its border and icon. */
export type ToastTone = (typeof TOAST_TONES)[number];
/** Where the stack sits on screen: top or bottom, at the start, center or end. `start` and `end` follow the reading direction. */
export type ToastPosition =
  | "top-start"
  | "top-center"
  | "top-end"
  | "bottom-start"
  | "bottom-center"
  | "bottom-end";

/** One toast in the queue, as `toast()` stores it and Toaster's `toasts` takes it. */
export interface Toast {
  /** Identifies the toast for `toast.dismiss(id)` and `onDismiss`. A new toast with the same id replaces the old one. */
  id: string;
  /**
   * The outcome it reports, which sets its border and icon.
   * @default "neutral"
   */
  tone?: ToastTone;
  /** The bold first line, announced with the description. */
  title: ReactNode;
  /** A line under the title. */
  description?: ReactNode;
  /** One control under the words, such as an Undo button. A toast with an action stays until it's closed, unless it sets `duration`. */
  action?: ReactNode;
  /**
   * Milliseconds on screen before it leaves on its own. `0` keeps it until it's closed.
   * @default Toaster's `duration`, or 0 when the toast has an `action`
   */
  duration?: number;
  /** Called with `false` once the toast has closed, whether the reader closed it or its time ran out. */
  onOpenChange?: (open: boolean) => void;
}

/* What the store keeps: a toast plus its revision, bumped on each push or update so the
   timer restarts, and whether it's on its way out, so it can play its exit first. */
interface QueuedToast extends Toast {
  revision?: number;
  isDismissing?: boolean;
}

/** What `toast()` takes: a `Toast` whose `id` is optional, since one is made when you leave it out. */
export type ToastInput = Omit<Toast, "id"> & { id?: string };

const TONES: Record<ToastTone, { panel: string; icon: string }> = {
  neutral: { panel: "border-border-strong", icon: "text-muted" },
  success: { panel: "border-success", icon: "text-success" },
  warning: { panel: "border-warning-border", icon: "text-warning" },
  danger: { panel: "border-danger", icon: "text-danger" },
  info: { panel: "border-info", icon: "text-info" },
};

const ICONS: Record<ToastTone, ReactNode> = {
  neutral: <circle cx="12" cy="12" r="10" />,
  success: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  warning: (
    <>
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    </>
  ),
  danger: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
};

/* The centered pair pin both inline edges and then let `mx-auto` take the slack: the
   stack has a max-width, so pinning both edges alone over-constrains the box and CSS
   drops one, parking it against the start edge. Auto margins split the remainder
   evenly instead, and stay correct in RTL without a translate. */
const POSITIONS: Record<ToastPosition, string> = {
  "top-start": "top-0 start-0 items-start",
  "top-center": "top-0 inset-x-0 mx-auto items-center",
  "top-end": "top-0 end-0 items-end",
  "bottom-start": "bottom-0 start-0 items-start",
  "bottom-center": "bottom-0 inset-x-0 mx-auto items-center",
  "bottom-end": "bottom-0 end-0 items-end",
};

/* ── The store ──────────────────────────────────────────────────────────────────
   A module-level store rather than a context, so `toast()` can be called from an
   event handler, a server-action result, or a file that is not a component, which
   is the whole reason this exists. `<Toaster />` also accepts `toasts` and
   `onDismiss`, so an app that already keeps this state (in a reducer, a URL, a store
   of its own) can drive it the way every other block in this library is driven.
   ─────────────────────────────────────────────────────────────────────────── */

let queue: QueuedToast[] = [];
/* How many Toasters are mounted: with none, nothing would play an exit, so a dismiss removes at once. */
let mountedToasters = 0;
const listeners = new Set<() => void>();
let counter = 0;

const emit = () => {
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const snapshot = () => queue;

function push(input: ToastInput) {
  counter += 1;
  const id = input.id ?? `toast-${counter}`;
  /* Same id replaces rather than stacks, so a repeated save says one thing, and the new
     revision restarts its time. */
  queue = [
    ...queue.filter((item) => item.id !== id),
    { ...input, id, revision: counter },
  ];
  emit();
  return id;
}

/** Changes a toast in place, keeping its spot in the stack, and restarts its time. */
function update(id: string, changes: Partial<Omit<ToastInput, "id">>) {
  counter += 1;
  /* A toast already leaving stays gone: a promise that settles after a dismiss mustn't bring it back. */
  queue = queue.map((item) =>
    item.id === id && !item.isDismissing
      ? { ...item, ...changes, revision: counter }
      : item,
  );
  emit();
}

/* Marks toasts to leave, so each plays its exit; the Toaster removes them once it ends. */
function dismiss(id?: string) {
  if (mountedToasters === 0) {
    queue = id ? queue.filter((item) => item.id !== id) : [];
    emit();
    return;
  }
  queue = queue.map((item) =>
    !id || item.id === id ? { ...item, isDismissing: true } : item,
  );
  emit();
}

function remove(id: string) {
  queue = queue.filter((item) => item.id !== id);
  emit();
}

/** What `toast.promise` shows at each stage: a toast, or a function of the result that returns one. */
export interface ToastPromiseStages<Result> {
  /** The toast shown while the promise runs, which stays until it settles. Give it an `id` so running the same task again replaces it rather than stacking. */
  loading: Omit<ToastInput, "duration">;
  /** The toast it changes to when the promise resolves, or a function of the result that returns it. */
  success:
    Omit<ToastInput, "id"> | ((result: Result) => Omit<ToastInput, "id">);
  /** The toast it changes to when the promise rejects, or a function of the error that returns it. */
  error: Omit<ToastInput, "id"> | ((error: unknown) => Omit<ToastInput, "id">);
}

/** Shows a toast while a promise runs and changes it to success or error when it settles. Returns the promise. */
function promise<Result>(
  task: Promise<Result>,
  stages: ToastPromiseStages<Result>,
): Promise<Result> {
  const id = push({ tone: "neutral", ...stages.loading, duration: 0 });
  task.then(
    (result) =>
      update(id, {
        tone: "success",
        duration: undefined,
        ...(typeof stages.success === "function"
          ? stages.success(result)
          : stages.success),
      }),
    (error: unknown) =>
      update(id, {
        tone: "danger",
        duration: undefined,
        ...(typeof stages.error === "function"
          ? stages.error(error)
          : stages.error),
      }),
  );
  return task;
}

const withTone = (tone: ToastTone) => (input: Omit<ToastInput, "tone">) =>
  push({ ...input, tone });

/**
 * Shows a toast from any code, with no provider or hook, and returns its id. `toast.success`,
 * `toast.warning`, `toast.danger` and `toast.info` set the tone; `toast.update(id, changes)`
 * changes one in place; `toast.promise(task, stages)` follows a promise; and
 * `toast.dismiss(id)` closes one, or every one with no id.
 */
export const toast = Object.assign(push, {
  success: withTone("success"),
  warning: withTone("warning"),
  danger: withTone("danger"),
  info: withTone("info"),
  update,
  promise,
  dismiss,
});

/** Returns the queue as it stands, for code outside React, such as a test or an event handler. */
export const getToasts = (): readonly Toast[] => queue;

/** Returns the live queue with `toast` and `dismiss`, for a component that renders toasts itself or reads how many are queued. */
export function useToasts() {
  const toasts = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { toasts, toast: push, dismiss };
}

/** Toaster's props. */
export interface ToasterProps {
  /** Where the stack sits on screen. */
  position?: ToastPosition;
  /** The most toasts shown at once. Past it, the oldest stop showing, so a burst can't cover the page. */
  max?: number;
  /** Milliseconds each toast stays on screen, unless the toast sets its own `duration`. */
  duration?: number;
  /** The accessible name of the region holding the toasts. */
  label?: string;
  /** The toasts to show, from your own state, in place of the ones `toast()` queues. */
  toasts?: Toast[];
  /** Runs with a toast's id when it's closed or its time runs out. Pass it with `toasts` and remove that toast from your state. */
  onDismiss?: (id: string) => void;
  /** The accessible name of each toast's close button. */
  closeLabel?: string;
  /**
   * The key that moves focus into the stack, so a keyboard user can reach a toast's
   * action or close it. `false` turns it off.
   * @default "F6"
   */
  hotkey?: string | false;
  /** Classes for the region holding the stack, merged after Toaster's own. */
  className?: string;
  /** Lands on the region holding the stack. */
  ref?: Ref<HTMLDivElement>;
}

/* Each toast is its own `role="status"`, polite, not `alert`, which interrupts whatever
 * a screen reader is saying. Anything that must interrupt is an error belonging in the
 * page, next to the thing that failed, not in a corner that disappears. Timers pause
 * while the pointer is over the stack or focus is inside it, so a toast cannot vanish
 * mid-read or mid-tab. A toast with an `action` defaults to no timer, so an undo stays
 * available until dismissed; set its `duration` to override. A toast that closes with
 * focus inside hands it to the next toast, or back to where it was before the stack.
 *
 * Timed toasts carry only what the reader may miss: anything they must act on takes an
 * `action`. An app whose readers need more time passes `duration={0}`, or a longer one
 * from a setting they choose (2.2.1).
 */
/**
 * Shows the queued toasts as a stack in a corner of the screen, above everything else
 * on the page. Mount it once, near your app's root.
 */
export function Toaster({
  position = "bottom-end",
  max = 4,
  duration = 5000,
  label = "Notifications",
  toasts: controlled,
  onDismiss,
  closeLabel = "Close",
  hotkey = "F6",
  className,
  ref,
}: ToasterProps) {
  const fromStore = useSyncExternalStore(subscribe, snapshot, snapshot);
  const items: readonly QueuedToast[] = controlled ?? fromStore;
  const isBottom = position.startsWith("bottom");
  /* Newest last in the queue; at the bottom the newest sits on top. The DOM follows what's
     on screen, so the Tab order runs the way the eye does. */
  const shown = isBottom ? items.slice(-max).reverse() : items.slice(-max);

  const [paused, setPaused] = useState(false);
  /* Called once a toast's exit has played: the store's copy goes, or your state's. */
  const close = (id: string) => (onDismiss ? onDismiss(id) : remove(id));

  /* Where focus was before it entered the stack, to go back to once the stack empties. */
  const focusBefore = useRef<HTMLElement | null>(null);
  /* Focus inside a toast that is leaving goes to the next toast's close button, or the
     one before, or back where it came from, never to the page (2.4.3). */
  const keepFocus = (leaving: HTMLElement) => {
    const items = Array.from(
      leaving.parentElement?.querySelectorAll<HTMLElement>(
        '[data-slot="toast"]',
      ) ?? [],
    );
    const index = items.indexOf(leaving);
    const next = items[index + 1] ?? items[index - 1];
    const target =
      next?.querySelector<HTMLElement>("[data-toast-close]") ??
      focusBefore.current;
    if (target?.isConnected) target.focus();
  };

  /* An open modal sits in the browser's top layer, above every z-index. As a popover the
	   region joins that layer, and re-raising it on each toast lands it above the modal. */
  const regionRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(regionRef, ref);
  useEffect(() => {
    const region = regionRef.current;
    if (!region || shown.length === 0) return;
    if (typeof region.showPopover !== "function") return;
    if (region.matches(":popover-open")) region.hidePopover();
    region.showPopover();
  }, [shown.length]);

  /* Asked again whenever the stack changes, not left to events alone: a focused close
	   button removed with its toast fires no blur, and an emptied stack drops its
	   handlers, either of which held every later toast on screen. */
  const shownIds = shown.map((item) => item.id).join(" ");
  useEffect(() => {
    const region = regionRef.current;
    setPaused(
      Boolean(
        region?.matches(":hover") || region?.contains(document.activeElement),
      ),
    );
  }, [shownIds]);

  useEffect(() => {
    mountedToasters += 1;
    return () => {
      mountedToasters -= 1;
      /* With the last Toaster gone, nothing will play the exits still waiting. */
      if (mountedToasters === 0 && queue.some((item) => item.isDismissing)) {
        queue = queue.filter((item) => !item.isDismissing);
        emit();
      }
    };
  }, []);

  /* The hotkey reaches the stack from anywhere on the page, as F6 moves between regions. */
  const hasToasts = shown.length > 0;
  useEffect(() => {
    if (!hotkey || !hasToasts) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== hotkey || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      const target = regionRef.current?.querySelector<HTMLElement>(
        "button, a[href], input, [tabindex]:not([tabindex='-1'])",
      );
      if (!target) return;
      event.preventDefault();
      target.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hotkey, hasToasts]);

  if (shown.length === 0) {
    /* Each toast announces itself, so an empty stack needs no region: it stays an
       unnamed box for the caller's ref, not an empty landmark in the reader's list. */
    return (
      <div
        ref={ref}
        /* The region holding the stack, named by `label`; an empty box while there are no toasts. */
        data-slot="toaster"
        className="sr-only"
      />
    );
  }

  return (
    <div
      ref={mergedRef}
      /* The region holding the stack, named by `label`; an empty box while there are no toasts. */
      data-slot="toaster"
      popover="manual"
      role="region"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={(event) => {
        setPaused(true);
        const from = event.relatedTarget;
        if (from instanceof HTMLElement && !event.currentTarget.contains(from))
          focusBefore.current = from;
      }}
      onBlurCapture={() => setPaused(false)}
      className={cn(
        /* The popover UA sheet centers, frames and clips; every one is undone here. */
        "pointer-events-none fixed inset-auto z-(--z-toast) m-0 flex max-h-screen w-full max-w-sm flex-col gap-2 overflow-visible border-0 bg-transparent p-4 text-inherit",
        "flex-col",
        POSITIONS[position],
        className,
      )}
    >
      {shown.map((item) => (
        <ToastItem
          key={item.id}
          toast={item}
          duration={duration}
          paused={paused}
          closeLabel={closeLabel}
          onDismiss={close}
          onLeaveWithFocus={keepFocus}
        />
      ))}
    </div>
  );
}

function ToastItem({
  toast: item,
  duration,
  paused,
  closeLabel,
  onDismiss,
  onLeaveWithFocus,
}: {
  toast: QueuedToast;
  duration: number;
  paused: boolean;
  closeLabel: string;
  onDismiss: (id: string) => void;
  onLeaveWithFocus: (element: HTMLElement) => void;
}) {
  const tone = item.tone ?? "neutral";
  /* No timer when the toast carries an action, so the action stays reachable. An
	   explicit `duration` on the toast overrides this. */
  const life = item.duration ?? (item.action ? 0 : duration);
  const left = useRef(life);
  const since = useRef(0);
  /* Leaving, not left: the toast stays mounted through its exit and reports the
	   dismissal when the animation ends. Every other overlay gets this from the top
	   layer, which holds a closed dialog on screen while it transitions; a toast is an
	   ordinary element, so unmounting it on the frame is what made it blink out. */
  const [leaving, setLeaving] = useState(false);
  /* A new revision (the same id pushed again, or updated) starts over: back on screen,
     with its full time. Reset during render, as React allows for derived state. */
  const [seenRevision, setSeenRevision] = useState(item.revision);
  if (seenRevision !== item.revision) {
    setSeenRevision(item.revision);
    setLeaving(false);
  }
  /* toast.dismiss marks the toast; it leaves through its exit like the close button. */
  if (item.isDismissing && !leaving) setLeaving(true);
  /* The exit reports once, whether the animation or the fallback ends it; the latest
     onDismiss is read from a ref so the fallback timer starts once per exit. */
  const reported = useRef(false);
  const report = (toastId: string) => {
    item.onOpenChange?.(false);
    onDismiss(toastId);
  };
  const onDismissRef = useRef(report);
  const onLeaveWithFocusRef = useRef(onLeaveWithFocus);
  useEffect(() => {
    onDismissRef.current = report;
    onLeaveWithFocusRef.current = onLeaveWithFocus;
  });
  /* A new revision gets its full time again, and may report its exit again. */
  useEffect(() => {
    left.current = life;
    reported.current = false;
  }, [item.revision, life]);
  const id = item.id;

  /* A layout cleanup runs before the toast leaves the page, while focus is still in it. */
  const element = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = element.current;
    return () => {
      if (node?.contains(node.ownerDocument.activeElement))
        onLeaveWithFocusRef.current(node);
    };
  }, []);

  /* The exit's fallback, as in @timonwa/react-hooks' useMountTransition: if the exit
     animation never runs, animationend never comes and the toast would never leave. */
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      if (reported.current) return;
      reported.current = true;
      onDismissRef.current(id);
    }, EXIT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [leaving, id]);

  useEffect(() => {
    if (life === 0 || paused || leaving) return;
    since.current = performance.now();
    const timer = setTimeout(() => setLeaving(true), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= performance.now() - since.current;
    };
  }, [life, paused, leaving, item.revision]);

  const isTitleOnly = !item.description && !item.action;
  return (
    <div
      ref={element}
      role="status"
      /* One toast: its icon, words, action and close button in a row. */
      data-slot="toast"
      /* The enter animation ends too, so the flag decides whether this is the exit. */
      onAnimationEnd={(event) => {
        /* Its own exit only: not an animation bubbling up from a child, and not
           while another of its animations is still running. */
        if (!leaving || event.target !== event.currentTarget) return;
        const element = event.currentTarget;
        const isStillRunning =
          typeof element.getAnimations === "function" &&
          element
            .getAnimations()
            .some((animation) => animation.playState === "running");
        if (isStillRunning || reported.current) return;
        reported.current = true;
        report(id);
      }}
      /* Escape closes the toast that holds focus, through its exit. */
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        setLeaving(true);
      }}
      className={cn(
        "pointer-events-auto flex w-full gap-3 rounded-lg border bg-surface-raised p-3 shadow-3",
        /* A lone title centers against the close button; a body lines up from the top. */
        isTitleOnly ? "items-center" : "items-start",
        /* Not `motion-safe:`, which would drop the class altogether under reduced
				   motion, and with no animation there is no animationend, so the toast
				   would never leave. base.css collapses every duration to near-zero
				   instead, which still fires. */
        leaving ? "animate-scale-out" : "animate-scale-in",
        TONES[tone].panel,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        /* The tone's icon, hidden from screen readers. */
        data-slot="toast-icon"
        className={cn(
          "size-5 shrink-0",
          !isTitleOnly && "mt-0.5",
          TONES[tone].icon,
        )}
      >
        {ICONS[tone]}
      </svg>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* Filled in after the toast mounts, so screen readers hear it; the stack
            itself isn't live, so nothing is announced twice (4.1.3). */}
        <LiveText>
          <p
            /* The bold first line, from `title`. */
            data-slot="toast-title"
            className="font-semibold text-sm text-text"
          >
            {item.title}
          </p>
          {item.description && (
            <p
              /* The line under the title, from `description`. */
              data-slot="toast-description"
              className="text-muted text-sm"
            >
              {item.description}
            </p>
          )}
        </LiveText>
        {item.action && (
          <div
            /* The box around the control from `action`. */
            data-slot="toast-actions"
            className="mt-1 flex gap-2"
          >
            {item.action}
          </div>
        )}
      </div>

      <CloseButton
        label={closeLabel}
        size="xs"
        /* Plays the exit, then reports the close, as the timer does. */
        onClick={() => setLeaving(true)}
        data-toast-close=""
        className="shrink-0"
      />
    </div>
  );
}
