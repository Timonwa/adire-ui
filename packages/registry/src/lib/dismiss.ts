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
   * Whether this layer is open and listening, such as the panel's `open` state.
   * @default true
   */
  enabled?: boolean;
}

/**
 * Calls `onEscape` with the key event when Escape is pressed while `enabled` is true and
 * this layer is the newest one open, so each press closes only the innermost layer. It
 * claims the key, so a `<dialog>` around the layer stays open, and skips a press already
 * handled or one canceling an IME composition. A modal `<dialog>` handles Escape itself
 * and doesn't need it.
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
  /** Called when the reader presses or focuses outside, or presses Escape. */
  onDismiss: () => void;
  /** Called with the outside event before dismissing; return `false` to keep the panel open, such as for a press on a toast. */
  shouldDismiss?: (event: Event) => boolean;
}

/**
 * Calls `onDismiss` while `open` is true when a press or keyboard focus lands outside every
 * element in `insideRefs`, or on Escape through `useEscapeKey`. Include the trigger in
 * `insideRefs`, so a press on it toggles the panel rather than closing and reopening it.
 * A touch counts on its `click`, so scrolling the page with a finger doesn't dismiss. A
 * modal `<dialog>` blocks outside presses and handles Escape itself, so it doesn't need it.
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
