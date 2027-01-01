"use client";

import { Code } from "@/ui/base/code";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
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
          "flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface-raised py-4 ps-5 pe-5 text-start transition-colors hover:border-border-strong",
          FOCUS_RING,
        )}
      >
        {/* The spaces keep the button's name readable, "Preset <code> Copy". */}
        <span className="shrink-0 text-sm text-muted">Preset</span>{" "}
        <Code variant="plain" className="min-w-0 flex-1 truncate">
          {preset}
        </Code>{" "}
        <span className="shrink-0 text-xs text-muted">
          {isCopied ? "Copied" : "Copy"}
        </span>
      </button>
      <VisuallyHidden role="status">
        {isCopied ? "Copied to the clipboard" : ""}
      </VisuallyHidden>
    </>
  );
}
