import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

/* Tells React these renders run inside act(), as a test harness does. */
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

/* Renders into a fresh container; `cleanup` unmounts it after each test. The virtual
   screen reader reads attributes, so a test reads a story as it first renders: a state
   changed later through a DOM property (a checkbox's `checked`) isn't seen. */
export async function render(node: ReactNode): Promise<HTMLElement> {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(node));
  return host;
}

export async function cleanup(): Promise<void> {
  await act(async () => root?.unmount());
  host?.remove();
  root = null;
  host = null;
}
