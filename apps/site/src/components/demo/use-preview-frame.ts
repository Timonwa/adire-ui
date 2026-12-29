import { useEffect, useEffectEvent, useState } from "react";
import { setModeAttribute } from "@/ui/base/theme-mode-script";
import {
  PREVIEW_HEIGHT,
  PREVIEW_READY,
  PREVIEW_REPORT,
  isPreviewMessage,
} from "@/lib/utils";

/* Re-sends a report when the page pings: a page that hydrates after the frame missed the first. */
function onPagePing(send: () => void) {
  const onMessage = (event: MessageEvent<unknown>) => {
    if (
      event.origin === window.location.origin &&
      isPreviewMessage(event.data) &&
      event.data.type === "adire-ui:ping"
    )
      send();
  };
  window.addEventListener("message", onMessage);
  return () => window.removeEventListener("message", onMessage);
}

export interface PreviewFrameState {
  /** The args or seeds the parent page sent; empty until it sends any. */
  args: Record<string, unknown>;
  /** A theme the parent page made, worn over Adire UI's default; null for the default. */
  themeCss: string | null;
}

/** The inside of a preview frame: takes the mode, args and theme the parent page sends, then says it's ready.
    `onArgs` hears each args message as it arrives, for a demo that acts on a command rather than renders a value. */
export function usePreviewFrame(
  onArgs?: (args: Record<string, unknown>) => void,
): PreviewFrameState {
  const [state, setState] = useState<PreviewFrameState>({
    args: {},
    themeCss: null,
  });
  const onArgsMessage = useEffectEvent((args: Record<string, unknown>) =>
    onArgs?.(args),
  );

  useEffect(() => {
    function onMessage(event: MessageEvent<unknown>) {
      if (
        event.origin !== window.location.origin ||
        !isPreviewMessage(event.data)
      )
        return;
      const message = event.data;
      if (message.type === "adire-ui:ping") sayReady();
      else if (message.type === "adire-ui:mode") setModeAttribute(message.mode);
      else if (message.type === "adire-ui:args") {
        setState((current) => ({ ...current, args: message.args }));
        onArgsMessage(message.args);
      } else setState((current) => ({ ...current, themeCss: message.css }));
    }
    /* The first paint already has the saved mode (ThemeModeScript) and the stage (CSS); this asks the
       page for anything it changed since, such as a preview's own mode or args. */
    const sayReady = () =>
      window.parent.postMessage(
        { type: PREVIEW_READY },
        window.location.origin,
      );
    window.addEventListener("message", onMessage);
    sayReady();
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return state;
}

/** A ref for the element whose height the frame takes on the page (DemoFrame's `fitHeight`). */
export function reportHeight(element: HTMLElement | null) {
  if (!element) return;
  const post = () =>
    window.parent.postMessage(
      {
        type: PREVIEW_HEIGHT,
        height: Math.ceil(element.getBoundingClientRect().height),
      },
      window.location.origin,
    );
  const observer = new ResizeObserver(post);
  observer.observe(element);
  const stopListening = onPagePing(post);
  return () => {
    observer.disconnect();
    stopListening();
  };
}

/** Tells the page around the frame about the demo's state (DemoFrame's `onReport`), as it changes. */
export function useReportToPage(report: Record<string, unknown>) {
  /* Keyed on the content, so a report rebuilt each render posts only when it changes. */
  const json = JSON.stringify(report);
  useEffect(() => {
    const post = () =>
      window.parent.postMessage(
        { type: PREVIEW_REPORT, report: JSON.parse(json) as unknown },
        window.location.origin,
      );
    post();
    return onPagePing(post);
  }, [json]);
}
