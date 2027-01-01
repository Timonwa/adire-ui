import {
  useEffect,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type RefObject,
} from "react";
import { FOCUSABLE_SELECTOR, isFocusable } from "@/lib/utils/dom";

/** What `useReturnFocus` takes besides `open`. */
export interface ReturnFocusOptions {
  /** The panel, so focus left inside it when it closes counts as lost and goes back to the opener. */
  containerRef?: RefObject<HTMLElement | null>;
  /**
   * Whether to return focus at all, such as `false` when the close moves focus on purpose.
   * @default true
   */
  enabled?: boolean;
}

/**
 * When `open` turns false, puts focus back on the element that had it when `open` turned
 * true, but only when focus was lost: left on the page body or inside `containerRef`. If
 * the reader closed the panel by clicking or tabbing somewhere else, focus stays there.
 */
export function useReturnFocus(
  open: boolean,
  { containerRef, enabled = true }: ReturnFocusOptions = {},
) {
  const openerRef = useRef<HTMLElement | null>(null);
  /* Counts setups, so a restore queued by a cleanup is skipped when the effect set up
     again meanwhile (StrictMode's second run, or a dependency change while open). */
  const setupCountRef = useRef(0);

  /* Before the panel commits: a child's autoFocus runs before any layout effect, so by
     then focus has already left the opener. */
  useInsertionEffect(() => {
    if (!open) return;
    const owner = containerRef?.current?.ownerDocument ?? document;
    const { activeElement } = owner;
    openerRef.current =
      activeElement instanceof HTMLElement ? activeElement : null;
  }, [open, containerRef]);

  useEffect(() => {
    if (!open || !enabled) return;
    setupCountRef.current += 1;
    const setupCount = setupCountRef.current;
    const opener = openerRef.current;
    /* Read while open: by the time the cleanup runs, an unmounting panel has cleared its ref. */
    const container = containerRef?.current ?? null;
    const owner = container?.ownerDocument ?? opener?.ownerDocument ?? document;

    return () => {
      /* After the close commits, when an unmounting panel has taken focus with it. */
      queueMicrotask(() => {
        if (setupCountRef.current !== setupCount) return;
        const focused = owner.activeElement;
        const isFocusLost =
          !focused ||
          focused === owner.body ||
          (container?.contains(focused) ?? false);
        if (isFocusLost && opener?.isConnected) opener.focus();
      });
    };
  }, [open, enabled, containerRef]);
}

/** What `useFocusHeldWhileInert` takes besides the holder. */
export interface FocusHeldWhileInertOptions {
  /** Whether the subtree is inert now, such as while its data is replaced. */
  inert: boolean;
}

/** The handlers `useFocusHeldWhileInert` returns, to spread on the subtree that turns inert. */
export interface FocusHeldWhileInertHandlers {
  /** Remembers which control inside the subtree had focus. */
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  /** Forgets it once focus leaves the subtree. */
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

/**
 * Keeps focus off the page body when `inert` lands on the subtree holding it (2.4.3).
 * While `inert` is true, focus waits on the element in `holderRef`, which sits outside
 * the subtree, and goes back to the control it left once `inert` is false again.
 * Spread the returned `onFocus` and `onBlur` on the subtree that turns inert.
 */
export function useFocusHeldWhileInert(
  holderRef: RefObject<HTMLElement | null>,
  { inert }: FocusHeldWhileInertOptions,
): FocusHeldWhileInertHandlers {
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  /* Set by the hook, so its cleanup removes only a tabindex it added itself. */
  const addedTabIndexRef = useRef(false);

  /* Remembered as it happens: once inert lands, browsers differ on whether the
     focused element still reports as active. */
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    lastFocusedRef.current = event.target;
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) {
      lastFocusedRef.current = null;
    }
  };

  useLayoutEffect(() => {
    const holder = holderRef.current;
    const last = lastFocusedRef.current;
    if (!inert || !holder || !last) return;
    const owner = holder.ownerDocument;
    const { activeElement } = owner;
    const isFocusLeaving =
      activeElement === last ||
      activeElement === null ||
      activeElement === owner.body;
    if (!isFocusLeaving) return;
    addedTabIndexRef.current = !holder.hasAttribute("tabindex");
    if (addedTabIndexRef.current) holder.tabIndex = -1;
    holder.focus({ preventScroll: true });
    return () => {
      const isStillHeld = owner.activeElement === holder;
      if (isStillHeld && last.isConnected) {
        last.focus();
        /* React ignores events while it commits, so `onFocus` misses this one. */
        lastFocusedRef.current = last;
      }
      if (addedTabIndexRef.current) holder.removeAttribute("tabindex");
      addedTabIndexRef.current = false;
    };
  }, [inert, holderRef]);

  return { onFocus, onBlur };
}

/* The first control after the element in reading order, or the last one before it, in
   the open dialog if there is one: the place a keyboard user was working. */
function getNeighborControl(node: HTMLElement): HTMLElement | undefined {
  const scope = node.closest("dialog") ?? node.ownerDocument.body;
  const controls = Array.from(
    scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((control) => !node.contains(control) && isFocusable(control));
  const isAfter = (control: HTMLElement) =>
    Boolean(
      node.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  return (
    controls.find(isAfter) ??
    controls.filter((control) => !isAfter(control)).pop()
  );
}

/**
 * A ref callback for something the reader can remove while focus is inside it, such as
 * an alert, a tag or a banner. When the element leaves the page with focus inside, focus
 * moves to the next control after it, or the last one before it, instead of falling to
 * the page (WCAG 2.4.3). It looks inside the open `<dialog>` when there is one, and
 * leaves focus alone when your code already moved it.
 */
export function keepFocusNearby(node: HTMLElement | null) {
  if (!node) return;
  /* The cleanup runs before the element leaves the page, while focus is still inside, so
     the neighbor is found now and focused once the element is gone and focus has fallen. */
  return () => {
    if (!node.contains(node.ownerDocument.activeElement)) return;
    const neighbor = getNeighborControl(node);
    queueMicrotask(() => {
      const active = node.ownerDocument.activeElement;
      const isLost = !active || active === node.ownerDocument.body;
      if (!node.isConnected && isLost) neighbor?.focus();
    });
  };
}
