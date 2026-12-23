"use client";

import { Lock, LockOpen } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { Tooltip } from "@/ui/components/tooltip";

/** Keeps one input as it is when Shuffle runs. */
export function LockButton({
  name,
  isLocked,
  onToggle,
}: {
  name: string;
  isLocked: boolean;
  onToggle: () => void;
}) {
  return (
    <Tooltip content={isLocked ? "Unlock" : "Lock"}>
      <IconButton
        label={`Lock ${name}`}
        aria-pressed={isLocked}
        variant="ghost"
        tone={isLocked ? "primary" : "neutral"}
        size="xs"
        onClick={onToggle}
        className={isLocked ? "bg-accent-soft" : "text-subtle"}
      >
        {isLocked ? <Lock /> : <LockOpen />}
      </IconButton>
    </Tooltip>
  );
}
