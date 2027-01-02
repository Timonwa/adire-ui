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
  /** The panel. Pass it for a panel that's hidden instead of removed when it closes, so focus left inside it goes back too. */
  containerRef?: RefObject<HTMLElement | null>;
  /**
   * Whether to return focus at all. Set it before the panel opens: a change while it's open can move focus early.
   * @default true
   */
  enabled?: boolean;
}

/**
 * Puts focus back on the element that had it before the panel opened, when `open` turns
 * false or the component leaves the page. It does so only when focus would be lost: when it
 * was inside the removed panel, or is still inside `containerRef`. When the reader has
 * already moved focus somewhere else, it stays there.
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
  /** Whether the content is inert now, such as while it's being saved. Pass the same value to the content's `inert`. */
  inert: boolean;
}

/** The handlers `useFocusHeldWhileInert` returns, to spread on the content that turns inert. */
export interface FocusHeldWhileInertHandlers {
  /** Remembers which control inside the content has focus. */
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  /** Forgets it once focus leaves the content. */
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

/**
 * Keeps a keyboard user's place while content is `inert`, which takes focus away from
 * whatever is inside it. Focus waits on the element in `holderRef`, and goes back to the
 * control it left once `inert` is false again. The holder has to be outside the inert
 * content, such as the element around it. Spread the returned handlers on the content.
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
 * A ref callback for something the reader can remove while focus is inside it, such as an
 * alert or a row with a Remove button. When the element leaves the page, focus moves to the
 * next control after it, or to the last one before it, instead of being lost. Inside a
 * `<dialog>` it stays in the dialog, and it does nothing when your code has already moved focus.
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
