import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/* ── Escape, one layer at a time ───────────────────────────────────────────────
   One document listener serves every open layer, and only the newest answers.
   Separate listeners can't do that: stopping propagation does not stop other
   listeners on the same node, so one press closed every open panel at once. */

type EscapeLayer = {
  onEscape: (event: KeyboardEvent) => void;
  order: number;
  commit: number;
};

const escapeLayers: EscapeLayer[] = [];
let lastLayerOrder = 0;
let commitIndex = 0;
let isCommitOpen = false;

/* Layers opened in one commit stack by render order, not effect order: React runs
   a child's effects before its parent's, which would put a panel under its parent. */
function getCommitIndex() {
  if (!isCommitOpen) {
    isCommitOpen = true;
    commitIndex += 1;
    queueMicrotask(() => {
      isCommitOpen = false;
    });
  }
  return commitIndex;
}

function getNextLayerOrder() {
  lastLayerOrder += 1;
  return lastLayerOrder;
}

function handleEscapeKey(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  /* Already handled inside (a menu closing itself), or Escape is canceling an IME composition. */
  if (event.defaultPrevented || event.isComposing) return;
  const top = escapeLayers[escapeLayers.length - 1];
  if (!top) return;
  /* Claimed, so an enclosing <dialog> doesn't cancel on the same press. */
  event.preventDefault();
  top.onEscape(event);
}

function pushEscapeLayer(
  onEscape: (event: KeyboardEvent) => void,
  order: number,
) {
  if (escapeLayers.length === 0) {
    document.addEventListener("keydown", handleEscapeKey);
  }
  const layer: EscapeLayer = { onEscape, order, commit: getCommitIndex() };
  let index = escapeLayers.length;
  while (index > 0) {
    const below = escapeLayers[index - 1];
    if (!below || below.commit !== layer.commit || below.order < layer.order) {
      break;
    }
    index -= 1;
  }
  escapeLayers.splice(index, 0, layer);
  return () => {
    const position = escapeLayers.indexOf(layer);
    if (position !== -1) escapeLayers.splice(position, 1);
    if (escapeLayers.length === 0) {
      document.removeEventListener("keydown", handleEscapeKey);
    }
  };
}

/** What `useEscapeKey` takes besides the handler. */
export interface EscapeKeyOptions {
  /**
   * Whether to listen, such as the panel's `open` state. Only an open layer should.
   * @default true
   */
  enabled?: boolean;
}

/**
 * Calls `onEscape` with the key event when the reader presses Escape. When several open
 * layers use the hook, only the newest answers, so each press closes one. It also keeps a
 * `<dialog>` around the layer open, and ignores a press your code already handled with
 * `preventDefault()`, or one that cancels text being composed, such as in Japanese.
 *
 * A modal `<dialog>` handles Escape itself and doesn't need it.
 */
export function useEscapeKey(
  onEscape: (event: KeyboardEvent) => void,
  { enabled = true }: EscapeKeyOptions = {},
) {
  const handleEscape = useEffectEvent(onEscape);
  const [order] = useState(getNextLayerOrder);

  /* Layout effect, so a layer opened in the same commit as its parent is in place
     before the next key press can arrive. */
  useLayoutEffect(() => {
    if (!enabled) return;
    return pushEscapeLayer((event) => handleEscape(event), order);
  }, [enabled, order]);
}

/** What `useDismiss` takes besides the elements that count as inside. */
export interface DismissOptions {
  /** Whether the panel is open. It listens only while `true`. */
  open: boolean;
  /** Called when the reader presses or moves focus outside the panel, or presses Escape. Close the panel here. */
  onDismiss: () => void;
  /** Called with the event for a press or focus outside, before `onDismiss`. Return `false` to keep the panel open, such as for a press on a toast. Escape doesn't call it. */
  shouldDismiss?: (event: Event) => boolean;
}

/**
 * Calls `onDismiss` while `open` is true when a press or focus lands outside every element
 * in `insideRefs`, or on Escape through `useEscapeKey`. Include the trigger, so a press on
 * it closes the panel instead of closing and reopening it. A touch counts when the finger
 * lifts, so scrolling the page doesn't close the panel.
 *
 * A modal `<dialog>` blocks the page behind it and handles Escape itself, so it doesn't need it.
 */
export function useDismiss(
  insideRefs: RefObject<HTMLElement | null>[],
  { open, onDismiss, shouldDismiss }: DismissOptions,
) {
  /* The last pointerdown's kind, so a touch waits for its click instead. */
  const pointerTypeRef = useRef("");

  const handleOutside = useEffectEvent((event: Event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    const elements = insideRefs
      .map((ref) => ref.current)
      .filter((element) => element !== null);
    /* Nothing rendered yet, so there is no "outside" to land in. */
    if (elements.length === 0) return;
    if (elements.some((element) => element.contains(target))) return;
    if (shouldDismiss && !shouldDismiss(event)) return;
    onDismiss();
  });

  /* The document the panel lives in, which isn't the global one inside an iframe. */
  const getOwnerDocument = useEffectEvent(
    () =>
      insideRefs.find((ref) => ref.current)?.current?.ownerDocument ?? document,
  );

  useEscapeKey(() => onDismiss(), { enabled: open });

  useEffect(() => {
    if (!open) return;
    const owner = getOwnerDocument();
    const onPointerDown = (event: PointerEvent) => {
      pointerTypeRef.current = event.pointerType;
      if (event.pointerType !== "touch") handleOutside(event);
    };
    const onClick = (event: MouseEvent) => {
      if (pointerTypeRef.current === "touch") handleOutside(event);
      pointerTypeRef.current = "";
    };
    const onFocusIn = (event: FocusEvent) => handleOutside(event);
    owner.addEventListener("pointerdown", onPointerDown);
    owner.addEventListener("click", onClick);
    owner.addEventListener("focusin", onFocusIn);
    return () => {
      owner.removeEventListener("pointerdown", onPointerDown);
      owner.removeEventListener("click", onClick);
      owner.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);
}
