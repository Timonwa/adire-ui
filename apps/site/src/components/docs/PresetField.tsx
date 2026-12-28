"use client";

import { useCopyToClipboard } from "@/lib/hooks";
import { FOCUS_RING, cn } from "@/lib/utils";

/** A theme's preset code as one button: clicking the label, the code or "Copy" copies it, so keyboard and screen readers meet one control. */
export function PresetField({ preset }: { preset: string }) {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <>
      <button
        type="button"
        onClick={() => void copy(preset)}
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface-raised ps-5 pe-5 text-start transition-colors hover:border-border-strong",
          FOCUS_RING,
        )}
      >
        <span className="shrink-0 text-sm text-muted">Preset</span>{" "}
        {/* The spaces keep the button's name readable, "Preset <code> Copy". The code drops the inline-code chip, so the field shows one border, not a box inside a box. */}
        <code className="min-w-0 flex-1 truncate rounded-none border-0 bg-transparent px-0 py-4 font-mono text-[0.8125rem] leading-6 text-text">
          {preset}
        </code>{" "}
        <span className="shrink-0 text-xs text-muted">
          {isCopied ? "Copied" : "Copy"}
        </span>
      </button>
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </>
  );
}
