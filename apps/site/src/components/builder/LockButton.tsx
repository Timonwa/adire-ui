"use client";

import { Lock, LockOpen } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { Tooltip } from "@/ui/composites/tooltip";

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
    <Tooltip
      content={isLocked ? "Let Shuffle change it" : "Keep when shuffling"}
    >
      <IconButton
        label={`Lock ${name}`}
        pressed={isLocked}
        variant="ghost"
        tone={isLocked ? "primary" : "neutral"}
        size="xs"
        onClick={onToggle}
      >
        {isLocked ? <Lock /> : <LockOpen />}
      </IconButton>
    </Tooltip>
  );
}
