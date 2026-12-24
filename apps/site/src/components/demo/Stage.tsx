import type { ReactNode } from "react";
import { cn } from "@adire/release/lib/utils/cn";

export interface StageProps {
  className?: string;
  children: ReactNode;
}

/** The stage every preview frame paints from its own page, the same as PreviewStage draws behind the frame. */
export function Stage({ className, children }: StageProps) {
  return (
    <div className={cn("preview-stage min-h-dvh", className)}>{children}</div>
  );
}
