import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/* Reads what a token resolves to in the current mode, so the page shows the value
   beside the name and follows the toolbar's mode switch. */
export function useResolvedStyle<TElement extends Element = HTMLDivElement>(
  property: string,
): [React.RefObject<TElement | null>, string] {
  const ref = useRef<TElement>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const read = () =>
      setValue(getComputedStyle(element).getPropertyValue(property));
    read();
    /* The mode and theme toolbars flip attributes on <html>; re-read when they do. */
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mode", "data-theme"],
    });
    return () => observer.disconnect();
  }, [property]);
  return [ref, value];
}

const toHex = (channel: string) =>
  Number(channel).toString(16).padStart(2, "0");

/** `rgb(a, b, c)` as `#aabbcc`; anything else passes through. */
export function formatColour(computed: string): string {
  const match = computed.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
  return match
    ? `#${toHex(match[1]!)}${toHex(match[2]!)}${toHex(match[3]!)}`
    : computed;
}

export function Swatch({
  utility,
  label,
  children,
  className,
}: {
  /** The background utility, `bg-primary-500`. */
  utility: string;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const [ref, value] = useResolvedStyle("background-color");
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div
        ref={ref}
        className={cn(
          "flex h-14 items-center justify-center rounded-md border border-border",
          utility,
        )}
      >
        {children}
      </div>
      <div className="text-xs leading-tight">
        <div className="truncate font-medium text-text">{label ?? utility}</div>
        <div className="truncate font-mono text-subtle">
          {formatColour(value)}
        </div>
      </div>
    </div>
  );
}

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg text-heading">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-6 text-text">
      {children}
    </div>
  );
}
